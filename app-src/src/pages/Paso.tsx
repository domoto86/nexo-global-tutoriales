import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { stepById, steps, tutorialByN, tutorialUrl } from '../data/content'
import { backend } from '../lib/backend'
import { useSession } from '../lib/session'
import { firstName, waLink } from '../lib/util'
import Stuck from '../components/Stuck'

export default function Paso() {
  const { id = '' } = useParams()
  const step = stepById(id)
  const { user, profile, leader } = useSession()
  const nav = useNavigate()
  const [showTut, setShowTut] = useState(false)
  const [stuck, setStuck] = useState(false)
  if (!step || !profile || !user) return <Navigate to="/camino" replace />
  const idx = steps.indexOf(step)
  const done = !!profile.steps?.[step.id]
  const tut = tutorialByN(step.tutorial)

  const markDone = async (v: boolean) => {
    const after = { ...profile.steps, [step.id]: v }
    const nextStep = steps.find((s) => !after[s.id])?.id || 'fin'
    await backend.setStep(user.uid, step.id, v, nextStep)
    if (v) nav(nextStep === 'fin' ? '/camino' : `/paso/${nextStep}`)
  }

  return (
    <div className="pt-1">
      <Link to="/camino" className="text-sm text-mute">‹ Mi camino</Link>
      <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-lime">Paso {idx + 1} de {steps.length}</p>
      <h1 className="text-2xl font-extrabold leading-tight">{step.title}</h1>
      <p className="mt-2 text-mute">{step.why}</p>

      {step.id === 'cuenta' && (
        leader?.nexoRefLink ? (
          <a href={leader.nexoRefLink} target="_blank" rel="noreferrer" className="btn-lime mt-5 w-full text-lg">
            Crear mi cuenta con el enlace de {firstName(leader.name)} ↗
          </a>
        ) : (
          <div className="card mt-5 text-sm">
            Para crear tu cuenta necesitas el enlace de invitación de tu líder.{' '}
            <a className="text-lime underline" target="_blank" rel="noreferrer"
               href={waLink(leader?.whatsapp, `Hola${leader ? ' ' + firstName(leader.name) : ''}, soy ${profile.name}. ¿Me envías tu enlace de invitación de Nexo?`)}>Pídeselo por WhatsApp</a>.
          </div>
        )
      )}

      <div className="card mt-5 p-0 overflow-hidden">
        <button onClick={() => setShowTut((v) => !v)} className="flex w-full items-center gap-3 p-4 text-left">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-lime/15 text-lime">▶</span>
          <span className="flex-1"><span className="block font-semibold">Ver el tutorial</span><span className="text-sm text-mute">Tutorial {tut.n} · {tut.title}</span></span>
          <span className="text-mute">{showTut ? '▴' : '▾'}</span>
        </button>
        {showTut && (
          <div className="border-t border-line">
            <iframe title={tut.title} src={tutorialUrl(tut.n)} className="h-[78dvh] w-full bg-white" allow="fullscreen" />
            <a href={tutorialUrl(tut.n)} target="_blank" rel="noreferrer" className="block p-3 text-center text-sm text-lime">Abrir en pantalla completa ↗</a>
          </div>
        )}
      </div>

      {step.extras && (
        <div className="mt-4 space-y-2">
          <p className="text-sm text-mute">Tutoriales de BIX:</p>
          {step.extras.map((n) => { const t = tutorialByN(n); return (
            <a key={n} href={tutorialUrl(n)} target="_blank" rel="noreferrer" className="card flex items-center justify-between py-3 text-sm">
              <span><span className="text-mute">{n} · </span>{t.title}</span><span className="text-mute">↗</span>
            </a>) })}
        </div>
      )}

      <div className="mt-6 space-y-3">
        {done ? (
          <>
            <div className="rounded-xl bg-lime/15 p-3 text-center font-semibold text-lime">✓ Ya completaste este paso</div>
            <button className="btn-ghost w-full text-sm" onClick={() => markDone(false)}>Marcar como pendiente</button>
          </>
        ) : (
          <button className="btn-lime w-full text-lg" onClick={() => markDone(true)}>¡Listo! Ya lo hice</button>
        )}
      </div>
      <button onClick={() => setStuck(true)} style={{ bottom: 'calc(80px + env(safe-area-inset-bottom))' }}
        className="fixed right-4 z-20 rounded-full border border-amber-300/60 bg-amber-400 px-5 py-3 font-bold text-ink shadow-[0_8px_30px_rgba(0,0,0,.5)] active:scale-95">
        🆘 Me atasqué
      </button>
      {stuck && <Stuck step={step} index={idx} onClose={() => setStuck(false)} />}
    </div>
  )
}
