// Reprend l'outil RH du notebook (cellule 4.3) : estimation, seuil, proposition,
// 3 facteurs qui augmentent le risque, 3 qui le diminuent, avertissement.
import { useEffect } from 'react'
import { ArrowDownRight, ArrowLeft, ArrowUpRight, HeartHandshake, Info } from 'lucide-react'
import { collaborateurs, modele, SEUIL, variableDe } from '../lib/modele'
import { formaterValeur, libelleColonne, pourcent, valeursFr, variablesFr } from '../lib/libelles'
import { journaliser } from '../lib/stockage'
import { Barre, Bouton, Carte, Encadre } from './ui'

function Facteurs({ titre, sousTitre, raisons, valeurs, hausse, max }) {
  const Icone = hausse ? ArrowUpRight : ArrowDownRight
  return (
    <Carte titre={titre} sousTitre={sousTitre}>
      {raisons.length ? (
        <ul className="space-y-4">
          {raisons.map((r) => {
            const variable = variableDe(r.colonne)
            const estNum = typeof valeurs[variable] === 'number'
            return (
              <li key={r.colonne}>
                <p className="flex items-center gap-2 text-sm font-medium">
                  <Icone aria-hidden="true" className={`size-4 ${hausse ? 'text-hausse' : 'text-baisse'}`} />
                  {estNum ? `${variablesFr[variable]} : ${formaterValeur(variable, valeurs[variable])}` : libelleColonne(r.colonne)}
                </p>
                <div className="mt-1.5 pl-6">
                  <Barre
                    valeur={Math.abs(r.contribution)}
                    max={max}
                    couleur={hausse ? 'bg-hausse' : 'bg-baisse'}
                    libelleValeur={`${hausse ? '+' : '−'}${Math.abs(r.contribution).toFixed(2).replace('.', ',')}`}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-sm text-encre-2">Aucun facteur marqué.</p>
      )}
    </Carte>
  )
}

export default function Fiche({ id, retour }) {
  const c = collaborateurs.find((x) => x.id === id)
  const existe = Boolean(c)
  useEffect(() => {
    if (existe) journaliser('Consultation de la fiche', id)
  }, [id, existe])
  if (!c) return <p>Employé introuvable.</p>

  const max = Math.max(...[...c.sujets, ...c.pointsPositifs].map((r) => Math.abs(r.contribution)), 0.01)
  const fausses = 10 - Math.round(modele.performance.test.precision * 10)

  return (
    <div className="space-y-6">
      <Bouton variante="discret" icone={ArrowLeft} className="-ml-4" onClick={retour}>Retour à la liste</Bouton>

      <div>
        <p className="font-mono text-sm text-encre-2">{c.id}</p>
        <h1 className="text-2xl font-semibold sm:text-3xl">{valeursFr[c.valeurs.JobRole] ?? c.valeurs.JobRole}</h1>
        <p className="text-encre-2">Service {valeursFr[c.valeurs.Department] ?? c.valeurs.Department}</p>
      </div>

      <Carte>
        <p className="text-sm text-encre-2">Estimation du risque de départ</p>
        <p className="mt-1 text-4xl font-semibold tabular-nums">{pourcent(c.proba)}</p>
        <div className="mt-4 max-w-md">
          <Barre valeur={c.proba} repere={SEUIL} />
          <p className="mt-1.5 text-sm text-encre-2">Seuil de signalement : {pourcent(SEUIL)} (trait vertical)</p>
        </div>
        <div className="mt-5">
          {c.signale ? (
            <Encadre icone={HeartHandshake} titre="Signalé : proposition">
              Planifier un entretien bienveillant pour comprendre ce qui ne va pas.
            </Encadre>
          ) : (
            <Encadre ton="neutre" titre="Non signalé">
              Le risque estimé est sous le seuil. Cela ne garantit pas que la personne restera.
            </Encadre>
          )}
        </div>
      </Carte>

      <div className="grid gap-6 lg:grid-cols-2">
        <Facteurs titre="Sujets à aborder" sousTitre="Facteurs qui augmentent le risque" raisons={c.sujets} valeurs={c.valeurs} hausse max={max} />
        <Facteurs titre="Points positifs" sousTitre="Facteurs qui diminuent le risque" raisons={c.pointsPositifs} valeurs={c.valeurs} hausse={false} max={max} />
      </div>

      <Encadre icone={Info} ton="neutre" titre="Estimation, pas une certitude">
        Sur 10 employés signalés, environ {fausses} ne partiraient pas. Aucune sanction, refus de promotion ou de formation ne doit en découler.
        L'employé peut demander l'accès à ces informations et les contester (RGPD, art. 15, 21 et 22).
      </Encadre>
    </div>
  )
}
