import { useEffect, useRef, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Bouton } from './ui'

const engagements = [
  "Le score est une estimation statistique, pas un jugement sur la personne. Il se trompe souvent : environ 7 personnes signalées sur 10 ne partiraient pas.",
  "La seule suite possible est un entretien bienveillant, proposé et non imposé. Aucune sanction, aucun refus de promotion, de formation ou d'augmentation ne doit en découler.",
  "Je ne partage pas les fiches et je ne les utilise pas pour classer ou comparer des personnes.",
  "Toute décision est prise par un humain. L'employé peut demander à connaître les informations le concernant et les contester.",
]

export default function Charte({ ouverte, onAccepter }) {
  const ref = useRef(null)
  const [coche, setCoche] = useState(false)

  useEffect(() => {
    const d = ref.current
    if (ouverte && !d.open) d.showModal()
    if (!ouverte && d.open) d.close()
  }, [ouverte])

  return (
    <dialog
      ref={ref}
      aria-labelledby="charte-titre"
      onCancel={(e) => e.preventDefault()}
      className="m-auto w-[min(36rem,calc(100%-2rem))] rounded-2xl bg-surface p-0 text-encre shadow-xl"
    >
      <div className="p-6 sm:p-8">
        <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primaire-doux">
          <ShieldCheck aria-hidden="true" className="size-6 text-primaire" />
        </div>
        <h2 id="charte-titre" className="text-xl font-semibold">Avant de commencer : charte d'usage</h2>
        <p className="mt-2 text-sm text-encre-2">
          Cet outil aide à repérer les employés avec qui un échange serait utile. Il ne décide de rien.
        </p>
        <ul className="mt-5 space-y-3 text-sm">
          {engagements.map((e) => (
            <li key={e} className="flex gap-3">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primaire" />
              <span>{e}</span>
            </li>
          ))}
        </ul>
        <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-bordure p-4 text-sm">
          <input type="checkbox" checked={coche} onChange={(e) => setCoche(e.target.checked)} className="mt-0.5 size-5 accent-primaire" />
          <span>J'ai lu cette charte et je m'engage à la respecter.</span>
        </label>
        <Bouton className="mt-5 w-full" disabled={!coche} onClick={() => { setCoche(false); onAccepter() }}>
          Accéder à l'outil
        </Bouton>
      </div>
    </dialog>
  )
}
