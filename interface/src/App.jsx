import { useEffect, useRef, useState } from 'react'
import { Scale, ShieldCheck, Users } from 'lucide-react'
import Charte from './components/Charte'
import Employes from './components/Employes'
import Ethique from './components/Ethique'
import Fiche from './components/Fiche'
import { journaliser, useStocke } from './lib/stockage'

const onglets = [
  { cle: 'employes', libelle: 'Employés', court: 'Employés', icone: Users },
  { cle: 'ethique', libelle: 'Éthique et cadre', court: 'Éthique', icone: ShieldCheck },
]

// Routage par ancre (#/employes, #/fiche/C-1042) : le bouton « retour » du navigateur fonctionne.
function lireRoute() {
  const [, page = 'employes', id] = window.location.hash.split('/')
  return { page: page || 'employes', id }
}

export default function App() {
  const [route, setRoute] = useState(lireRoute)
  const [charte, setCharte] = useStocke('charte', null)
  const titre = useRef(null)

  useEffect(() => {
    const maj = () => setRoute(lireRoute())
    window.addEventListener('hashchange', maj)
    return () => window.removeEventListener('hashchange', maj)
  }, [])

  // Au changement de page : focus sur le contenu pour les lecteurs d'écran, retour en haut.
  // Pas au premier chargement : le lien « Aller au contenu » doit rester le premier arrêt clavier.
  // On compare à la route précédente (robuste au double appel des effets en StrictMode).
  const routePrecedente = useRef(null)
  useEffect(() => {
    const cle = `${route.page}/${route.id ?? ''}`
    const precedente = routePrecedente.current
    routePrecedente.current = cle
    if (precedente === null || precedente === cle) return
    titre.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [route.page, route.id])

  const allerVers = (page, id) => (window.location.hash = id ? `/${page}/${id}` : `/${page}`)
  const actif = route.page === 'ethique' ? 'ethique' : 'employes'

  const accepter = () => {
    setCharte({ date: new Date().toISOString() })
    journaliser("Charte d'usage acceptée", '—')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-lg focus:bg-surface focus:p-3">
        Aller au contenu
      </a>

      <header className="border-b border-bordure bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primaire text-white" aria-hidden="true">
              <Scale className="size-5" />
            </div>
            <div>
              <p className="font-semibold leading-tight">HumanForYou</p>
              <p className="text-sm leading-tight text-encre-2">Accompagnement RH</p>
            </div>
          </div>
          <nav aria-label="Navigation principale">
            <ul className="flex gap-1 overflow-x-auto">
              {onglets.map(({ cle, libelle, court, icone: Icone }) => (
                <li key={cle}>
                  <a
                    href={`#/${cle}`}
                    aria-current={actif === cle ? 'page' : undefined}
                    className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${actif === cle ? 'bg-primaire-doux text-primaire-fonce' : 'text-encre-2 hover:bg-slate-100 hover:text-encre'}`}
                  >
                    <Icone aria-hidden="true" className="size-4" />
                    <span className="sm:hidden">{court}</span>
                    <span className="hidden sm:inline">{libelle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="contenu" ref={titre} tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 outline-none sm:px-6">
        {route.page === 'fiche' && <Fiche key={route.id} id={route.id} retour={() => allerVers('employes')} />}
        {route.page === 'ethique' && <Ethique />}
        {!['fiche', 'ethique'].includes(route.page) && <Employes ouvrir={(id) => allerVers('fiche', id)} />}
      </main>

      <footer className="sticky bottom-0 border-t border-bordure bg-surface/95 backdrop-blur">
        <p className="mx-auto max-w-6xl px-4 py-3 text-center text-sm text-encre-2 sm:px-6">
          Estimation, pas une certitude. Aucune sanction, refus de promotion ou de formation ne doit en découler.
        </p>
      </footer>

      <Charte ouverte={!charte} onAccepter={accepter} />
    </div>
  )
}
