"""Exporte le modèle final du notebook vers interface/src/data/modele.json.

Reproduit les étapes de main.ipynb (pointage jusqu'au 30/09/2015, dédoublonnage,
retrait des variables sensibles, split 80/20, régression logistique C=0.1
class_weight="balanced", seuil lu sur la courbe ROC de validation croisée).

L'interface recalcule la probabilité côté navigateur (produit scalaire + sigmoïde) :
aucune donnée ne quitte le poste RH. Le JSON contient aussi des probabilités de
référence calculées par scikit-learn pour vérifier que le calcul JS est identique.

Usage : python export_modele.py
"""
import json
import os
import warnings
import zipfile

import numpy as np
import pandas as pd
from sklearn.base import clone
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score, roc_curve
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

DATASET_PATH = os.path.join("datasets", "dataset")
SORTIE = os.path.join("interface", "src", "data", "modele.json")
FIN = "2015-09-30"
RAPPEL_CIBLE = 0.70

# scikit-learn >= 1.10 annonce le remplacement de C par alpha. On garde C=0.1 comme le notebook.
warnings.filterwarnings("ignore", message=".*'C' was deprecated.*", category=FutureWarning)


def charger():
    lire = lambda nom: pd.read_csv(os.path.join(DATASET_PATH, nom))
    general = lire("general_data.csv")
    employee_survey = lire("employee_survey_data.csv")
    manager_survey = lire("manager_survey_data.csv")
    with zipfile.ZipFile(os.path.join(DATASET_PATH, "in_out_time.zip")) as z:
        in_time = pd.read_csv(z.open("in_time.csv"), index_col=0)
        out_time = pd.read_csv(z.open("out_time.csv"), index_col=0)
    in_time.index.name = out_time.index.name = "EmployeeID"

    in_time = in_time.loc[:, in_time.columns <= FIN].apply(pd.to_datetime)
    out_time = out_time.loc[:, out_time.columns <= FIN].apply(pd.to_datetime)
    duree = (out_time - in_time).apply(lambda s: s.dt.total_seconds() / 3600)
    pointage = pd.DataFrame({
        "MeanWorkHours": duree.mean(axis=1),
        "AbsentDays": in_time.dropna(axis=1, how="all").isna().sum(axis=1),
    })

    df = (general.merge(employee_survey, on="EmployeeID", how="left", validate="one_to_one")
          .merge(manager_survey, on="EmployeeID", how="left", validate="one_to_one")
          .merge(pointage, left_on="EmployeeID", right_index=True, how="left", validate="one_to_one"))

    # Dédoublonnage : 1470 employés copiés 3 fois, on garde la copie la plus complète.
    colonnes_nan = df.columns[df.isna().any()]
    profil = df.drop(columns=["EmployeeID", "MeanWorkHours", "AbsentDays"]).drop(columns=colonnes_nan)
    groupe = profil.groupby(list(profil.columns), dropna=False).ngroup()
    df["groupe"] = groupe
    df["nb_nan"] = df.isna().sum(axis=1)
    df = (df.sort_values("nb_nan", kind="stable").drop_duplicates("groupe")
          .sort_index().drop(columns=["groupe", "nb_nan"]).reset_index(drop=True))

    for col in df.select_dtypes(exclude="number").columns:
        df[col] = df[col].astype("category")
    for col in df.select_dtypes(include=["int64", "float64"]).columns:
        df[col] = pd.to_numeric(df[col], downcast="integer")
    return df


def main():
    df = charger()
    y = (df["Attrition"] == "Yes").astype(int)
    X = df.drop(columns=["Attrition", "EmployeeID", "EmployeeCount", "Over18", "StandardHours",
                         "Gender", "MaritalStatus", "Age", "DistanceFromHome", "AbsentDays"])

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

    numeriques = X_train.select_dtypes(include="number").columns.tolist()
    categories = X_train.columns.difference(numeriques).tolist()
    preparation = ColumnTransformer([
        ("numerique", Pipeline([("imputation", SimpleImputer(strategy="median")),
                                ("standardisation", StandardScaler())]), numeriques),
        ("categoriel", Pipeline([("imputation", SimpleImputer(strategy="most_frequent")),
                                 ("encodage", OneHotEncoder(handle_unknown="ignore", sparse_output=False))]), categories),
    ])
    modele = Pipeline([("preparation", preparation),
                       ("modele", LogisticRegression(max_iter=1000, class_weight="balanced", C=0.1))])

    plis = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    proba_val = cross_val_predict(clone(modele), X_train, y_train, cv=plis, method="predict_proba")[:, 1]
    fpr, tpr, seuils = roc_curve(y_train, proba_val)
    i = int(np.argmax(tpr >= RAPPEL_CIBLE))
    seuil = float(seuils[i])

    modele.fit(X_train, y_train)
    proba_test = modele.predict_proba(X_test)[:, 1]
    pred_test = (proba_test >= seuil).astype(int)

    prep = modele.named_steps["preparation"]
    scaler = prep.named_transformers_["numerique"].named_steps["standardisation"]
    encodeur = prep.named_transformers_["categoriel"].named_steps["encodage"]
    medianes = prep.named_transformers_["numerique"].named_steps["imputation"].statistics_
    noms = [n.split("__", 1)[1] for n in prep.get_feature_names_out()]
    lr = modele.named_steps["modele"]

    # Audit d'équité sur les prédictions de validation croisée (comme le notebook 3.9).
    audit = df.loc[X_train.index, ["Gender", "MaritalStatus", "Age"]].copy()
    audit["AgeBand"] = pd.cut(audit["Age"], [17, 25, 35, 45, 100], labels=["18-25", "26-35", "36-45", "46+"])
    pred_val = pd.Series((proba_val >= seuil).astype(int), index=y_train.index)
    equite = {}
    for critere in ["Gender", "AgeBand", "MaritalStatus"]:
        g = audit[critere]
        taux = pred_val.groupby(g, observed=True).mean()
        rappel = pred_val[y_train == 1].groupby(g[y_train == 1], observed=True).mean()
        effectif = g.value_counts()
        equite[critere] = [
            {"groupe": str(k), "effectif": int(effectif[k]), "tauxSignales": round(float(taux[k]), 3),
             "rappel": round(float(rappel[k]), 3), "ratio": round(float(taux[k] / taux.max()), 3)}
            for k in taux.index
        ]

    # Collaborateurs du jeu de test, pseudonymisés : identifiant neutre, aucun attribut sensible.
    rng = np.random.default_rng(7)
    codes = rng.permutation(np.arange(1000, 1000 + len(X_test)))
    collaborateurs = []
    for (idx, ligne), code, p in zip(X_test.iterrows(), codes, proba_test):
        valeurs = {}
        for c in X_test.columns:
            v = ligne[c]
            valeurs[c] = str(v) if c in categories else round(float(v), 4)
        collaborateurs.append({"id": f"C-{code}", "valeurs": valeurs, "probaReference": round(float(p), 6)})
    collaborateurs.sort(key=lambda c: c["id"])

    export = {
        "version": "1.0",
        "genereLe": pd.Timestamp.now().strftime("%Y-%m-%d"),
        "modele": "Régression logistique (C=0,1, class_weight=balanced)",
        "seuil": round(seuil, 6),
        "intercept": float(lr.intercept_[0]),
        "numeriques": [
            {"nom": n, "moyenne": float(m), "ecartType": float(s), "mediane": float(md)}
            for n, m, s, md in zip(numeriques, scaler.mean_, scaler.scale_, medianes)
        ],
        "categoriels": [
            {"nom": n, "modalites": [str(v) for v in cats]}
            for n, cats in zip(categories, encodeur.categories_)
        ],
        "colonnes": noms,
        "coefficients": [float(c) for c in lr.coef_[0]],
        "performance": {
            "validation": {"rappel": round(float(tpr[i]), 3), "faussesAlertes": round(float(fpr[i]), 3),
                           "precision": round(float(precision_score(y_train, (proba_val >= seuil).astype(int))), 3)},
            "test": {"rappel": round(float(recall_score(y_test, pred_test)), 3),
                     "precision": round(float(precision_score(y_test, pred_test)), 3),
                     "signales": int(pred_test.sum()), "effectif": int(len(y_test)),
                     "departs": int(y_test.sum()), "departsDetectes": int(((pred_test == 1) & (y_test == 1)).sum())},
        },
        "equite": equite,
        "collaborateurs": collaborateurs,
    }

    os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
    with open(SORTIE, "w", encoding="utf-8") as f:
        json.dump(export, f, ensure_ascii=False, indent=1)
    print(f"Seuil {seuil:.3f} | test : rappel {export['performance']['test']['rappel']}, "
          f"précision {export['performance']['test']['precision']}, {pred_test.sum()} signalés")
    print(f"Écrit : {SORTIE}")


if __name__ == "__main__":
    main()
