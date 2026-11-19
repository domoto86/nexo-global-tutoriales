import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Progress } from '../components/ui'
import { steps } from '../data/content'
import { backend } from '../lib/backend'
import { setRef, useSession } from '../lib/session'
import { firstName, waLink } from '../lib/util'

function WhoInvited() {
  const { user } = useSession()
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const go = async () => {
    const slug = code.trim().toLowerCase()
    const l = slug && (await backend.getLeader(slug))
    if (!l) return setErr('No encontramos ese código. Pídeselo a la persona que te invitó.')
    setRef(slug); await backend.setLeaderSlug(user!.uid, slug)
  }
  return (
    <div className="card mb-5 border-lime/40">
      <h2 className="text-lg font-bold">¿Quién te invitó?</h2>
      <p className="mt-1 text-sm text-mute">Escribe el código de tu líder (lo ves al final de su enlace, por ejemplo <b>enrique</b>).</p>
      <div className="mt-3 flex gap-2">
        <input className="input" value={code} onChange={(e) => { setCode(e.target.value); setErr('') }} placeholder="código del líder" autoCapitalize="none" />
        <button className="btn-lime" onClick={go}>Listo</button>
      </div>
      {err && <p className="mt-2 text-sm text-red-300">{err}</p>}
    </div>
  )
}

function PhoneAsk() {
  const { user } = useSession()
  const [v, setV] = useState('')
  return (
    <div className="card mb-5">
      <p className="font-semibold">Tu WhatsApp</p>
      <p className="text-sm text-mute">Para que tu líder te pueda escribir si ve que te atascaste.</p>
      <div className="mt-3 flex gap-2">
        <input className="input" inputMode="tel" placeholder="+57 300 123 4567" value={v} onChange={(e) => setV(e.target.value)} />
        <button className="btn-lime" disabled={v.replace(/\D/g, '').length < 8} onClick={() => backend.setPhone(user!.uid, v.trim())}>Guardar</button>
      </div>
    </div>
  )
}

export default function Camino() {
  const { profile, leader } = useSession()
  if (!profile) return null
  const done = steps.filter((s) => profile.steps?.[s.id]).length
  const next = steps.find((s) => !profile.steps?.[s.id])
  return (
    <div className="pt-2">
      {!profile.leaderSlug && <WhoInvited />}
      {profile.leaderSlug && !profile.phone && <PhoneAsk />}
      <h1 className="text-2xl font-extrabold">Hola, {firstName(profile.name)} 👋</h1>
      <p className="text-mute">{next ? `Vas en el paso ${done + 1} de ${steps.length}.` : '¡Completaste todo tu camino!'}</p>
      <div className="mt-3 flex items-center gap-3"><Progress value={done / steps.length} /><span className="text-sm font-semibold text-lime">{done}/{steps.length}</span></div>

      <ol className="relative mt-6 space-y-3">
        {steps.map((s, i) => {
          const isDone = !!profile.steps?.[s.id]
          const isNext = next?.id === s.id
          return (
            <li key={s.id}>
              <Link to={`/paso/${s.id}`} className={`card flex items-center gap-4 transition ${isNext ? 'border-lime bg-panel2 shadow-[0_0_0_4px_rgba(155,234,66,.08)]' : ''} ${isDone ? 'opacity-75' : ''}`}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg font-bold ${isDone ? 'bg-lime text-ink' : isNext ? 'border-2 border-lime text-lime' : 'border border-line text-mute'}`}>
                  {isDone ? '✓' : i + 1}
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{s.title}</span>
                  <span className="text-sm text-mute">{isDone ? 'Hecho' : isNext ? 'Siguiente paso · toca para empezar' : 'Pendiente'}</span>
                </span>
                <span className="text-mute">›</span>
              </Link>
            </li>
          )
        })}
      </ol>

      {!next && (
        <div className="card mt-5 border-lime/50 text-center">
          <p className="text-3xl">🎉</p>
          <p className="mt-1 font-bold">¡Ya estás dentro!</p>
          <p className="text-sm text-mute">Mira en Tutoriales cómo reinvertir o retirar tus ganancias.</p>
        </div>
      )}

      {leader && (
        <div className="card mt-6 flex items-center gap-3">
          <Avatar name={leader.name} url={leader.photoUrl} />
          <div className="flex-1"><p className="text-xs text-mute">Tu líder</p><p className="font-semibold">{leader.name}</p></div>
          <a className="btn-ghost px-3 py-2 text-sm" target="_blank" rel="noreferrer"
             href={waLink(leader.whatsapp, `Hola ${firstName(leader.name)}, soy ${profile.name}.`)}>WhatsApp</a>
        </div>
      )}
    </div>
  )
}
