# Outil RH HumanForYou (React)

Interface d'accompagnement RH construite sur le modèle final du notebook (régression logistique, seuil 0,51).
Elle indique quels employés ont un risque de départ au-dessus du seuil et pourquoi (facteurs qui augmentent / diminuent le risque). Elle ne décide rien.

## Lancer

```sh
# 1. Exporter le modèle (depuis la racine du dépôt, avec l'environnement Python du projet)
python export_modele.py          # écrit interface/src/data/modele.json

# 2. Lancer l'interface
cd interface
npm install
npm run dev                      # http://localhost:5173
npm run verifier                 # vérifie que le calcul JS = scikit-learn
```

## Architecture

| Fichier | Rôle |
|---|---|
| `../export_modele.py` | Reproduit le pipeline du notebook et exporte moyennes, écarts-types, modalités, coefficients, seuil, audit d'équité et collaborateurs de test pseudonymisés. |
| `src/lib/modele.js` | Recalcule la probabilité dans le navigateur (standardisation + one-hot + sigmoïde) et les raisons (valeur × coefficient). |
| `src/lib/libelles.js` | Noms français et formats lisibles. |
| `src/lib/stockage.js` | Charte et journal stockés en local (`localStorage`), aucun serveur. |
| `src/components/` | Charte d'usage, Employés (liste), Fiche (outil RH du notebook 4.3), Éthique et cadre. |

## Garde-fous éthiques intégrés

- Charte d'usage à accepter avant tout accès.
- Liste triée par identifiant, sans score (pas de classement).
- Score visible uniquement dans la fiche, toujours avec ses raisons et sa fiabilité réelle (3 alertes sur 10 se confirment).
- Variables sensibles exclues et expliquées ; audit d'équité affiché, y compris la limite sur l'âge.
- Journal de consultation (traçabilité, AI Act), effacement des données locales, polices système (aucun appel externe).
- Accessibilité : contraste AA, navigation clavier, focus visible, cibles de 44 px, `prefers-reduced-motion`, tableaux alternatifs aux graphiques.
