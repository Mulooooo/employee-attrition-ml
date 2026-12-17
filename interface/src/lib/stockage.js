// Tout reste dans le navigateur du poste RH (localStorage) : pas de serveur, pas de transfert.
import { useCallback, useSyncExternalStore } from 'react'

const PREFIXE = 'hfy-rh:'
const abonnes = new Set()
const notifier = () => abonnes.forEach((f) => f())
const cache = new Map()

function lire(cle, defaut) {
  const brut = localStorage.getItem(PREFIXE + cle)
  if (!cache.has(cle) || cache.get(cle).brut !== brut) {
    let valeur = defaut
    try {
      if (brut !== null) valeur = JSON.parse(brut)
    } catch {
      // Valeur illisible (modifiée à la main) : on repart de la valeur par défaut.
    }
    cache.set(cle, { brut, valeur })
  }
  return cache.get(cle).valeur
}

export function ecrire(cle, valeur) {
  localStorage.setItem(PREFIXE + cle, JSON.stringify(valeur))
  notifier()
}

export function useStocke(cle, defaut) {
  const abonner = useCallback((f) => {
    abonnes.add(f)
    return () => abonnes.delete(f)
  }, [])
  const valeur = useSyncExternalStore(abonner, () => lire(cle, defaut))
  const modifier = useCallback((v) => ecrire(cle, typeof v === 'function' ? v(lire(cle, defaut)) : v), [cle, defaut])
  return [valeur, modifier]
}

// Journal de traçabilité (supervision humaine) : qui a consulté quoi, quand.
export function journaliser(action, id) {
  const journal = lire('journal', [])
  // Évite le doublon du double montage de React en développement (StrictMode).
  const dernier = journal[0]
  if (dernier && dernier.action === action && dernier.id === id && Date.now() - Date.parse(dernier.date) < 1500) return
  ecrire('journal', [{ date: new Date().toISOString(), action, id }, ...journal].slice(0, 500))
}

export function effacerTout() {
  Object.keys(localStorage).filter((k) => k.startsWith(PREFIXE)).forEach((k) => localStorage.removeItem(k))
  cache.clear()
  notifier()
}
