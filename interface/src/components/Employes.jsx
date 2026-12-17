import { useMemo, useState } from 'react'
import { ChevronRight, Info, Search } from 'lucide-react'
import { collaborateurs, signales } from '../lib/modele'
import { valeursFr } from '../lib/libelles'
import { Encadre, Pastille } from './ui'

const champ = 'min-h-11 rounded-xl border border-bordure bg-surface px-3 text-sm'

export default function Employes({ ouvrir }) {
  const [recherche, setRecherche] = useState('')
  const [seulementSignales, setSeulementSignales] = useState(true)

  const liste = useMemo(
    () =>
      (seulementSignales ? signales : collaborateurs).filter((c) =>
        c.id.toLowerCase().includes(recherche.trim().toLowerCase()),
      ),
    [recherche, seulementSignales],
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">Employés</h1>
        <p className="mt-2 text-encre-2">
          <strong className="text-encre">{signales.length}</strong> employés sur {collaborateurs.length} ont un risque de départ au-dessus du seuil.
          Ouvrez une fiche pour voir les facteurs.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center" role="search">
        <label className="relative flex-1">
          <span className="sr-only">Rechercher un identifiant</span>
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-encre-2" />
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un identifiant (ex. C-1042)"
            className={`${champ} w-full pl-9`}
          />
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={seulementSignales} onChange={(e) => setSeulementSignales(e.target.checked)} className="size-5 accent-primaire" />
          Seulement les employés signalés
        </label>
      </div>

      <Encadre icone={Info} ton="neutre">
        Liste triée par identifiant pseudonymisé, sans score, pour ne pas classer les personnes entre elles.
      </Encadre>

      <p className="text-sm text-encre-2" aria-live="polite">
        {liste.length} {liste.length > 1 ? 'employés' : 'employé'}
      </p>

      <ul className="divide-y divide-bordure overflow-hidden rounded-2xl border border-bordure bg-surface">
        {liste.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => ouvrir(c.id)}
              className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-200 hover:bg-slate-50"
            >
              <span className="hidden w-20 shrink-0 font-mono text-sm font-medium sm:block">{c.id}</span>
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-mono font-medium sm:hidden">{c.id}</span>
                <span className="block">{valeursFr[c.valeurs.JobRole] ?? c.valeurs.JobRole}</span>
                <span className="block text-encre-2">{valeursFr[c.valeurs.Department] ?? c.valeurs.Department}</span>
              </span>
              <span className="shrink-0">
                {c.signale ? <Pastille ton="hausse">Signalé</Pastille> : <Pastille>Non signalé</Pastille>}
              </span>
              <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-encre-2" />
              <span className="sr-only">Ouvrir la fiche</span>
            </button>
          </li>
        ))}
        {liste.length === 0 && <li className="px-5 py-10 text-center text-sm text-encre-2">Aucun employé ne correspond.</li>}
      </ul>
    </div>
  )
}
