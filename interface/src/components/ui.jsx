// Primitives d'interface : peu nombreuses, accessibles, cohérentes.

export function Carte({ titre, sousTitre, children, className = '', as: Balise = 'section' }) {
  return (
    <Balise className={`rounded-2xl border border-bordure bg-surface p-5 sm:p-6 ${className}`}>
      {titre && (
        <header className="mb-4">
          <h2 className="text-lg font-semibold">{titre}</h2>
          {sousTitre && <p className="mt-1 text-sm text-encre-2">{sousTitre}</p>}
        </header>
      )}
      {children}
    </Balise>
  )
}

const tons = {
  neutre: 'bg-slate-100 text-slate-700',
  primaire: 'bg-primaire-doux text-primaire-fonce',
  hausse: 'bg-hausse-doux text-hausse',
  baisse: 'bg-baisse-doux text-baisse',
}

export function Pastille({ ton = 'neutre', children, icone: Icone }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium whitespace-nowrap ${tons[ton]}`}>
      {Icone && <Icone aria-hidden="true" className="size-3.5" />}
      {children}
    </span>
  )
}

export function Encadre({ icone: Icone, titre, children, ton = 'primaire' }) {
  const styles = {
    primaire: 'border-primaire/20 bg-primaire-doux',
    neutre: 'border-bordure bg-slate-50',
    hausse: 'border-hausse/25 bg-hausse-doux',
  }
  return (
    <div className={`flex gap-3 rounded-xl border p-4 ${styles[ton]}`}>
      {Icone && <Icone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-encre-2" />}
      <div className="text-sm">
        {titre && <p className="font-semibold">{titre}</p>}
        <div className="text-encre-2">{children}</div>
      </div>
    </div>
  )
}

// Barre horizontale à une série : la valeur est toujours écrite en texte à côté (jamais la couleur seule).
export function Barre({ valeur, max = 1, couleur = 'bg-primaire', libelleValeur, repere }) {
  const largeur = Math.max(0, Math.min(1, valeur / max)) * 100
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-2 flex-1 rounded-full bg-slate-100" aria-hidden="true">
        <div className={`h-2 rounded-full ${couleur}`} style={{ width: `${largeur}%` }} />
        {repere !== undefined && (
          <div className="absolute -top-1 h-4 w-0.5 rounded bg-encre" style={{ left: `${(repere / max) * 100}%` }} />
        )}
      </div>
      {libelleValeur && <span className="w-14 shrink-0 text-right text-sm tabular-nums text-encre">{libelleValeur}</span>}
    </div>
  )
}

export function Bouton({ variante = 'primaire', className = '', icone: Icone, children, ...props }) {
  const styles = {
    primaire: 'bg-primaire text-white hover:bg-primaire-fonce',
    secondaire: 'border border-bordure bg-surface text-encre hover:bg-slate-50',
    discret: 'text-primaire hover:bg-primaire-doux',
  }
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors duration-200 disabled:opacity-50 ${styles[variante]} ${className}`}
      {...props}
    >
      {Icone && <Icone aria-hidden="true" className="size-4" />}
      {children}
    </button>
  )
}
