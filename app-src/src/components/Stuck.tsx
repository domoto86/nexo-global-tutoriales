import { useState } from 'react'
import type { Step } from '../data/content'
import { backend } from '../lib/backend'
import { useSession } from '../lib/session'
import { firstName, waLink } from '../lib/util'

export default function Stuck({ step, index, onClose }: { step: Step; index: number; onClose: () => void }) {
  const { user, profile, leader } = useSession()
  const [choice, setChoice] = useState(step.stuck[0])
  const [extra, setExtra] = useState('')
  const msg = [choice, extra.trim()].filter(Boolean).join('. ')
  const text = `Hola${leader ? ' ' + firstName(leader.name) : ''}, soy ${profile?.name}. Estoy en el paso ${index + 1} (${step.title}): ${msg}`
  const send = () => {
    // Se abre WhatsApp primero (los navegadores bloquean ventanas abiertas después de esperar)
    window.open(waLink(leader?.whatsapp, text), '_blank')
    if (user && profile?.leaderSlug)
      backend.createHelp({ uid: user.uid, name: profile.name, leaderSlug: profile.leaderSlug, step: step.id, message: msg }).catch(console.error)
    onClose()
  }
  return (
    <div className="fixed inset-0 z-40 flex items-end bg-black/60 sm:items-center" onClick={onClose}>
      <div className="mx-auto w-full max-w-xl rounded-t-3xl border border-line bg-panel p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}
           style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}>
        <h2 className="text-xl font-bold">¿Qué pasó?</h2>
        <p className="text-sm text-mute">{leader ? `${firstName(leader.name)} recibirá tu mensaje por WhatsApp.` : 'Se abrirá WhatsApp con tu mensaje.'}</p>
        <div className="mt-4 space-y-2">
          {[...step.stuck, 'Otra cosa'].map((o) => (
            <button key={o} onClick={() => setChoice(o)} className={`w-full rounded-xl border p-3 text-left text-sm ${choice === o ? 'border-lime bg-lime/10' : 'border-line'}`}>{o}</button>
          ))}
        </div>
        <textarea className="input mt-3" rows={2} placeholder="Cuéntale más (opcional)" value={extra} onChange={(e) => setExtra(e.target.value)} />
        <button className="btn-lime mt-4 w-full" onClick={send}>Enviar por WhatsApp</button>
        <button className="mt-2 w-full p-2 text-sm text-mute" onClick={onClose}>Cancelar</button>
      </div>
    </div>
  )
}
