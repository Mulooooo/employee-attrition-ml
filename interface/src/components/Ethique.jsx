import { useState } from 'react'
import { AlertTriangle, Ban, CheckCircle2, EyeOff, Trash2 } from 'lucide-react'
import { modele } from '../lib/modele'
import { pourcent } from '../lib/libelles'
import { effacerTout, useStocke } from '../lib/stockage'
import { Barre, Bouton, Carte, Encadre } from './ui'

const fait = [
  'Estime une probabilité de départ à partir de données RH professionnelles.',
  "Explique chaque estimation : les facteurs qui l'augmentent et ceux qui la diminuent.",
  'Propose un entretien bienveillant au-delà du seuil.',
  "Une raison = valeur de l'employé (standardisée) × poids du modèle (régression logistique).",
]
const faitPas = [
  'Ne décide rien : ni sanction, ni promotion, ni formation, ni rémunération.',
  'Ne classe pas les personnes entre elles.',
  "N'utilise ni l'âge, ni le genre, ni la situation familiale, ni le lieu de résidence, ni les absences.",
]
const exclues = [
  ['Âge, genre, situation familiale', 'Critères de discrimination interdits (Code du travail, art. L1132-1).'],
  ['Distance domicile-travail', 'Révèle le lieu de résidence, critère également protégé.'],
  ['Jours d’absence', 'Peut refléter la santé ou une grossesse ; aucun lien utile avec le départ (corrélation −0,007).'],
]
const libellesCriteres = { Gender: 'Genre', AgeBand: "Tranche d'âge", MaritalStatus: 'Situation familiale' }
const libellesGroupes = { Female: 'Femmes', Male: 'Hommes', Divorced: 'Divorcé·es', Married: 'Marié·es', Single: 'Célibataires' }

function Liste({ items, icone: Icone, couleur }) {
  return (
    <ul className="space-y-2 text-sm">
      {items.map((t) => (
        <li key={t} className="flex gap-2">
          <Icone aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${couleur}`} />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  )
}

export default function Ethique() {
  const [journal] = useStocke('journal', [])
  const [confirmer, setConfirmer] = useState(false)
  const { validation, test } = modele.performance

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">Éthique et cadre</h1>
        <p className="mt-2 max-w-2xl text-encre-2">
          Ce que vaut l'estimation, les données exclues, l'audit d'équité et le cadre légal.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Carte titre="Ce que fait l'outil"><Liste items={fait} icone={CheckCircle2} couleur="text-baisse" /></Carte>
        <Carte titre="Ce qu'il ne fait pas"><Liste items={faitPas} icone={Ban} couleur="text-encre-2" /></Carte>
      </div>

      <Carte titre="Fiabilité" sousTitre={`Mesurée sur ${test.effectif} employés que le modèle n'avait jamais vus.`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-3xl font-semibold tabular-nums">{test.departsDetectes} / {test.departs}</p>
            <p className="text-sm text-encre-2">départs réels repérés (rappel {pourcent(test.rappel)} ; {pourcent(validation.rappel)} en validation)</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-3xl font-semibold tabular-nums">{test.departsDetectes} / {test.signales}</p>
            <p className="text-sm text-encre-2">personnes signalées qui sont réellement parties (précision {pourcent(test.precision)})</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-encre-2">
          Le modèle rate encore des départs et se trompe souvent quand il signale quelqu'un. C'est pourquoi il ne sert qu'à proposer un échange.
          Modèle : {modele.modele}. Seuil : {pourcent(modele.seuil)}, choisi pour repérer 70 % des départs en validation.
        </p>
      </Carte>

      <Carte titre="Données exclues volontairement">
        <ul className="divide-y divide-bordure text-sm">
          {exclues.map(([quoi, pourquoi]) => (
            <li key={quoi} className="flex gap-3 py-3">
              <EyeOff aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-encre-2" />
              <span><span className="font-medium">{quoi}</span> : <span className="text-encre-2">{pourquoi}</span></span>
            </li>
          ))}
        </ul>
      </Carte>

      <Carte titre="Audit d'équité" sousTitre="Part des personnes signalées par groupe. Règle des 4/5 : un groupe signalé moins de 80 % autant que le plus signalé doit être expliqué.">
        <div className="grid gap-6 md:grid-cols-3">
          {Object.entries(modele.equite).map(([critere, groupes]) => (
            <div key={critere}>
              <h3 className="mb-3 text-sm font-semibold">{libellesCriteres[critere]}</h3>
              <ul className="space-y-3">
                {groupes.map((g) => (
                  <li key={g.groupe}>
                    <p className="mb-1 flex items-center gap-1.5 text-sm">
                      {libellesGroupes[g.groupe] ?? g.groupe}
                      {g.ratio < 0.8 && (
                        <span className="inline-flex items-center gap-1 text-hausse">
                          <AlertTriangle aria-hidden="true" className="size-3.5" /> sous la règle des 4/5
                        </span>
                      )}
                    </p>
                    <Barre valeur={g.tauxSignales} libelleValeur={pourcent(g.tauxSignales)} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <details className="mt-5 text-sm">
          <summary className="text-primaire">Voir le détail en tableau</summary>
          <table className="mt-3 w-full text-left">
            <caption className="sr-only">Audit d'équité détaillé</caption>
            <thead className="text-encre-2">
              <tr><th className="py-1 font-medium">Groupe</th><th className="py-1 text-right font-medium">Effectif</th><th className="py-1 text-right font-medium">Signalés</th><th className="py-1 text-right font-medium">Rappel</th><th className="py-1 text-right font-medium">Ratio 4/5</th></tr>
            </thead>
            <tbody>
              {Object.values(modele.equite).flat().map((g) => (
                <tr key={g.groupe} className="border-t border-bordure">
                  <td className="py-1.5">{libellesGroupes[g.groupe] ?? g.groupe}</td>
                  <td className="py-1.5 text-right tabular-nums">{g.effectif}</td>
                  <td className="py-1.5 text-right tabular-nums">{pourcent(g.tauxSignales)}</td>
                  <td className="py-1.5 text-right tabular-nums">{pourcent(g.rappel)}</td>
                  <td className="py-1.5 text-right tabular-nums">{g.ratio.toFixed(2).replace('.', ',')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <div className="mt-5">
          <Encadre icone={AlertTriangle} ton="hausse" titre="Limite connue : l'âge">
            <p>
              Une partie de l'écart est justifiée : les plus jeunes partent réellement plus souvent, un modèle juste les signale donc davantage.
            </p>
            <p className="mt-2">
              Le vrai problème est ailleurs : le modèle n'utilise pas l'âge mais le retrouve via l'expérience, et il ne repère que{' '}
              {pourcent(modele.equite.AgeBand.at(-1).rappel)} des départs des 46 ans et plus, contre {pourcent(modele.equite.AgeBand[0].rappel)} chez les 18-25 ans.
              Ne vous fiez pas à l'absence d'alerte pour ces employés. L'audit doit être refait à chaque mise à jour du modèle.
            </p>
          </Encadre>
        </div>
      </Carte>

      <Carte titre="Cadre et droits">
        <ul className="space-y-2 text-sm text-encre-2">
          <li><span className="font-medium text-encre">RGPD, art. 22</span> : aucune décision fondée uniquement sur un traitement automatisé. Un humain décide toujours.</li>
          <li><span className="font-medium text-encre">RGPD, art. 13 à 15</span> : les employés sont informés du traitement et peuvent accéder aux données et à l'explication les concernant.</li>
          <li><span className="font-medium text-encre">Règlement européen sur l'IA</span> : les systèmes d'IA utilisés en gestion des ressources humaines sont classés à haut risque (annexe III). Transparence, supervision humaine et traçabilité sont obligatoires.</li>
          <li><span className="font-medium text-encre">Minimisation</span> : identifiants pseudonymisés, aucune donnée envoyée à un serveur, tout reste sur ce poste.</li>
        </ul>
      </Carte>

      <Carte titre="Journal de consultation" sousTitre="Traçabilité des consultations sur ce poste.">
        {journal.length === 0 ? (
          <p className="text-sm text-encre-2">Aucune action enregistrée.</p>
        ) : (
          <ol className="max-h-64 divide-y divide-bordure overflow-y-auto text-sm">
            {journal.map((e, i) => (
              <li key={i} className="flex gap-4 py-2">
                <time dateTime={e.date} className="w-36 shrink-0 tabular-nums text-encre-2">{new Date(e.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</time>
                <span className="w-16 shrink-0 font-mono">{e.id}</span>
                <span>{e.action}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {!confirmer ? (
            <Bouton variante="secondaire" icone={Trash2} onClick={() => setConfirmer(true)}>Effacer les données de ce poste</Bouton>
          ) : (
            <>
              <span className="text-sm">Le journal et l'acceptation de la charte seront effacés. Confirmer ?</span>
              <Bouton variante="secondaire" onClick={() => { effacerTout(); setConfirmer(false) }}>Oui, effacer</Bouton>
              <Bouton variante="discret" onClick={() => setConfirmer(false)}>Annuler</Bouton>
            </>
          )}
        </div>
      </Carte>

      <p className="text-xs text-encre-2">Modèle exporté le {modele.genereLe} · version {modele.version}</p>
    </div>
  )
}
