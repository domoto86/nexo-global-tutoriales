import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Avatar, Progress } from '../components/ui'
import { stepById, steps } from '../data/content'
import { backend } from '../lib/backend'
import { useSession } from '../lib/session'
import type { HelpRequest, Leader, Profile } from '../lib/types'
import { agoText, daysSince, firstName, inviteUrl, waLink } from '../lib/util'

const STALE_DAYS = 3

function ProfileForm({ slug }: { slug: string }) {
  const [l, setL] = useState<Leader | null>(null)
  const [saved, setSaved] = useState(false)
  useEffect(() => { backend.getLeader(slug).then(setL) }, [slug])
  if (!l) return null
  const incomplete = !l.whatsapp || !l.nexoRefLink
  const save = async () => {
    await backend.saveLeader(slug, { name: l.name, whatsapp: l.whatsapp || '', nexoRefLink: (l.nexoRefLink || '').trim() })
    setSaved(true); setTimeout(() => setSaved(false), 2000)
  }
  return (
    <details className="card" open={incomplete}>
      <summary className="cursor-pointer font-semibold">{incomplete ? '⚠️ Completa tus datos de líder' : 'Mis datos de líder'}</summary>
      <div className="mt-3 space-y-3">
        <div><label className="label">Nombre que verán tus referidos</label><input className="input" value={l.name} onChange={(e) => setL({ ...l, name: e.target.value })} /></div>
        <div><label className="label">Tu WhatsApp (con código de país, ej. +57 300 123 4567)</label><input className="input" inputMode="tel" value={l.whatsapp || ''} onChange={(e) => setL({ ...l, whatsapp: e.target.value })} /></div>
        <div>
          <label className="label">Tu Referral Link de Nexo</label>
          <input className="input" inputMode="url" placeholder="https://…" value={l.nexoRefLink || ''} onChange={(e) => setL({ ...l, nexoRefLink: e.target.value })} />
          <p className="mt-1 text-xs text-mute">El mismo enlace que hoy copias en Nexo y mandas por WhatsApp. La app lo abre en el paso 1, así cada referido queda asociado a ti en Nexo.</p>
        </div>
        <button className="btn-lime w-full" onClick={save}>{saved ? '✓ Guardado' : 'Guardar'}</button>
      </div>
    </details>
  )
}

type Filter = 'todos' | 'ayuda' | 'estancados' | 'terminados'

export default function Lider() {
  const { profile } = useSession()
  const slug = profile?.leaderOf || ''
  const [refs, setRefs] = useState<Profile[]>([])
  const [help, setHelp] = useState<HelpRequest[]>([])
  const [filter, setFilter] = useState<Filter>('todos')
  const [copied, setCopied] = useState(false)
  useEffect(() => { if (slug) return backend.watchReferrals(slug, setRefs) }, [slug])
  useEffect(() => { if (slug) return backend.watchHelp(slug, setHelp) }, [slug])

  const openHelp = help.filter((h) => !h.resolved)
  const rows = useMemo(() => refs.map((r) => {
    const done = steps.filter((s) => r.steps?.[s.id]).length
    return { r, done, finished: done === steps.length, stale: done < steps.length && daysSince(r.lastActivityAt) >= STALE_DAYS,
      help: openHelp.filter((h) => h.uid === r.uid) }
  }).sort((a, b) => b.help.length - a.help.length || Number(b.stale) - Number(a.stale) || a.done - b.done), [refs, help])

  if (profile?.role !== 'leader' || !slug) return <Navigate to="/camino" replace />
  const link = inviteUrl(slug)
  const shown = rows.filter((x) => filter === 'todos' || (filter === 'ayuda' && x.help.length) || (filter === 'estancados' && x.stale) || (filter === 'terminados' && x.finished))
  const count = { todos: rows.length, ayuda: rows.filter((x) => x.help.length).length, estancados: rows.filter((x) => x.stale).length, terminados: rows.filter((x) => x.finished).length }

  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-2xl font-extrabold">Mis referidos</h1>

      <div className="card border-lime/40 bg-panel2">
        <p className="text-sm text-mute">Tu enlace para invitar (el único que tienes que mandar)</p>
        <p className="mt-1 break-all font-mono text-sm text-lime">{link}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button className="btn-ghost text-sm" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>{copied ? '✓ Copiado' : 'Copiar'}</button>
          <a className="btn-lime text-sm" target="_blank" rel="noreferrer"
             href={waLink('', `Hola 👋 Te invito a Nexo Global. Aquí tienes tu camino paso a paso para abrir tu cuenta: ${link}`)}>Compartir</a>
        </div>
      </div>

      <ProfileForm slug={slug} />

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="card p-3"><p className="text-2xl font-bold">{count.todos}</p><p className="text-xs text-mute">referidos</p></div>
        <div className="card p-3"><p className="text-2xl font-bold text-amber-300">{count.ayuda}</p><p className="text-xs text-mute">piden ayuda</p></div>
        <div className="card p-3"><p className="text-2xl font-bold text-lime">{count.terminados}</p><p className="text-xs text-mute">terminaron</p></div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {(['todos', 'ayuda', 'estancados', 'terminados'] as Filter[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`shrink-0 rounded-full border px-3 py-1.5 text-sm capitalize ${filter === f ? 'border-lime bg-lime text-ink' : 'border-line text-mute'}`}>
            {f === 'ayuda' ? 'Necesitan ayuda' : f} ({count[f]})
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="card text-center text-mute">{rows.length ? 'Nadie en este filtro.' : 'Aún no tienes referidos. ¡Comparte tu enlace!'}</p>}
      <ul className="space-y-3">
        {shown.map(({ r, done, finished, stale, help: hs }) => {
          const cur = stepById(r.currentStep || '')
          return (
            <li key={r.uid} className={`card ${hs.length ? 'border-amber-400/60' : ''}`}>
              <div className="flex items-center gap-3">
                <Avatar name={r.name} url={r.photoUrl} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{r.name}</p>
                  <p className="text-xs text-mute">
                    {finished ? '✓ Terminó todo' : `Paso ${done + 1}: ${cur?.short || ''}`} ·{' '}
                    <span className={stale ? 'text-red-300' : ''}>{agoText(r.lastActivityAt)}</span>
                  </p>
                </div>
                <a className="btn-ghost px-3 py-2 text-sm" target="_blank" rel="noreferrer"
                   href={waLink(r.phone, `Hola ${firstName(r.name)}, ¿cómo vas con tu cuenta de Nexo?`)}>💬</a>
              </div>
              <div className="mt-3"><Progress value={done / steps.length} /></div>
              {hs.map((h) => (
                <div key={h.id} className="mt-3 flex items-start gap-2 rounded-xl bg-amber-400/10 p-3 text-sm">
                  <span>🆘</span>
                  <div className="flex-1"><b>{stepById(h.step)?.short}:</b> {h.message}<p className="text-xs text-mute">{new Date(h.createdAt).toLocaleString('es')}</p></div>
                  <button className="rounded-lg border border-line px-2 py-1 text-xs" onClick={() => backend.resolveHelp(h.id)}>Resuelto</button>
                </div>
              ))}
            </li>
          )
        })}
      </ul>
      <p className="text-center text-xs text-mute">El avance lo marca cada referido. Puedes confirmarlo en IB Portal.</p>
    </div>
  )
}
