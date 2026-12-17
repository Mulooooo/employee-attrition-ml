// Traductions reprises du notebook (variables_fr, valeurs_fr) + formats lisibles pour les RH.

export const variablesFr = {
  MeanWorkHours: 'Heures de présence par jour',
  TotalWorkingYears: "Années d'expérience",
  YearsAtCompany: 'Ancienneté',
  YearsWithCurrManager: 'Années avec le manager actuel',
  YearsSinceLastPromotion: 'Années depuis la dernière promotion',
  NumCompaniesWorked: 'Entreprises précédentes',
  EnvironmentSatisfaction: 'Satisfaction environnement',
  JobSatisfaction: 'Satisfaction travail',
  WorkLifeBalance: 'Équilibre vie pro / perso',
  JobInvolvement: 'Implication',
  PerformanceRating: 'Performance',
  Education: "Niveau d'étude",
  JobLevel: 'Niveau hiérarchique',
  MonthlyIncome: 'Salaire mensuel',
  PercentSalaryHike: 'Augmentation de salaire',
  StockOptionLevel: "Actions de l'entreprise",
  TrainingTimesLastYear: "Formations l'an dernier",
  BusinessTravel: 'Déplacements',
  Department: 'Service',
  EducationField: "Domaine d'étude",
  JobRole: 'Métier',
}

export const valeursFr = {
  Travel_Frequently: 'fréquents',
  Travel_Rarely: 'rares',
  'Non-Travel': 'jamais',
  'Human Resources': 'RH',
  'Research & Development': 'R&D',
  Sales: 'Ventes',
  'Life Sciences': 'Sciences de la vie',
  Medical: 'Médecine',
  Marketing: 'Marketing',
  'Technical Degree': 'Technique',
  Other: 'Autre',
  'Healthcare Representative': 'Délégué santé',
  'Laboratory Technician': 'Technicien labo',
  Manager: 'Manager',
  'Manufacturing Director': 'Directeur production',
  'Research Director': 'Directeur recherche',
  'Research Scientist': 'Chercheur',
  'Sales Executive': 'Commercial',
  'Sales Representative': 'Représentant commercial',
}

const echelles = {
  EnvironmentSatisfaction: ['faible', 'moyenne', 'élevée', 'très élevée'],
  JobSatisfaction: ['faible', 'moyenne', 'élevée', 'très élevée'],
  JobInvolvement: ['faible', 'moyenne', 'élevée', 'très élevée'],
  WorkLifeBalance: ['mauvais', 'correct', 'bon', 'très bon'],
  PerformanceRating: ['faible', 'correcte', 'excellente', 'exceptionnelle'],
  Education: ['avant le bac', 'bac', 'licence', 'master', 'doctorat'],
}

const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
const ans = (v) => `${nombre.format(v)} ${v >= 2 ? 'ans' : 'an'}`

export function formaterValeur(variable, v) {
  if (typeof v === 'string') return valeursFr[v] ?? v
  if (echelles[variable]) return `note ${v} / ${echelles[variable].length} (${echelles[variable][Math.round(v) - 1]})`
  switch (variable) {
    case 'MeanWorkHours':
      return `${nombre.format(v)} h`
    case 'TotalWorkingYears':
    case 'YearsAtCompany':
    case 'YearsWithCurrManager':
    case 'YearsSinceLastPromotion':
      return ans(v)
    case 'PercentSalaryHike':
      return `${nombre.format(v)} %`
    case 'MonthlyIncome':
      return nombre.format(Math.round(v))
    case 'JobLevel':
      return `niveau ${v} / 5`
    case 'StockOptionLevel':
      return `niveau ${v} / 3`
    default:
      return nombre.format(v)
  }
}

// « BusinessTravel_Travel_Frequently » -> « Déplacements : fréquents »
export function libelleColonne(colonne) {
  const [variable, ...reste] = colonne.split('_')
  const valeur = reste.join('_')
  const base = variablesFr[variable] ?? variable
  return valeur ? `${base} : ${valeursFr[valeur] ?? valeur}` : base
}

export const pourcent = (p) => `${Math.round(p * 100)} %`
