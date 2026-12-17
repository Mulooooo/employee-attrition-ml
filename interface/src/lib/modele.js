// Portage JS du pipeline scikit-learn exporté par export_modele.py.
// Préparation : numériques standardisés (x - moyenne) / écart-type, qualitatives en one-hot.
// Score : sigmoïde(intercept + somme(valeur préparée × coefficient)).
// Une « raison » = valeur préparée × coefficient (même calcul que le notebook, cellule 4.3).
import donnees from '../data/modele.json'

export const modele = donnees
export const SEUIL = donnees.seuil

function preparer(valeurs) {
  const vecteur = []
  for (const n of donnees.numeriques) {
    const brute = valeurs[n.nom]
    const v = brute === null || brute === undefined || Number.isNaN(brute) ? n.mediane : brute
    vecteur.push((v - n.moyenne) / n.ecartType)
  }
  for (const c of donnees.categoriels) {
    // handle_unknown="ignore" : une modalité inconnue donne une ligne de zéros.
    for (const m of c.modalites) vecteur.push(valeurs[c.nom] === m ? 1 : 0)
  }
  return vecteur
}

export function estimer(valeurs) {
  const x = preparer(valeurs)
  let logit = donnees.intercept
  const raisons = donnees.colonnes.map((col, i) => {
    const contribution = x[i] * donnees.coefficients[i]
    logit += contribution
    return { colonne: col, contribution }
  })
  const proba = 1 / (1 + Math.exp(-logit))
  const tri = [...raisons].sort((a, b) => b.contribution - a.contribution)
  return {
    proba,
    signale: proba >= SEUIL,
    // Seuls les facteurs qui poussent vraiment dans un sens sont montrés.
    sujets: tri.filter((r) => r.contribution > 0.01).slice(0, 3),
    pointsPositifs: tri.filter((r) => r.contribution < -0.01).slice(-3).reverse(),
  }
}

export const collaborateurs = donnees.collaborateurs.map((c) => ({ ...c, ...estimer(c.valeurs) }))
export const signales = collaborateurs.filter((c) => c.signale)

// Variable d'origine d'une colonne one-hot (« BusinessTravel_Travel_Frequently » -> « BusinessTravel »).
export const variableDe = (colonne) => colonne.split('_')[0]
