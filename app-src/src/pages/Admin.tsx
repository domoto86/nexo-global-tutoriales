import { useEffect, useState } from 'react'
import { backend } from '../lib/backend'
import { useSession } from '../lib/session'
import type { Profile } from '../lib/types'
import { slugify } from '../lib/util'
import { Avatar } from '../components/ui'

export default function Admin() {
  const { user, isOwner, refreshOwner } = useSession()
  const [owner, setOwner] = useState<string | null | undefined>(undefined)
  const [users, setUsers] = useState<Profile[]>([])
  const [q, setQ] = useState('')
  const load = () => backend.listUsers().then((u) => setUsers(u.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))))
  useEffect(() => { backend.getOwnerUid().then(setOwner) }, [])
  useEffect(() => { if (isOwner) load() }, [isOwner])

  if (owner === undefined) return <p className="text-mute">Cargando…</p>
  if (!owner) return (
    <div className="card mt-4">
      <h1 className="text-xl font-bold">Configurar administración</h1>
      <p className="mt-2 text-sm text-mute">Nadie administra la app todavía. Si eres el dueño, toca el botón: quedarás como único administrador (solo se puede hacer una vez).</p>
      <button className="btn-lime mt-4 w-full" onClick={async () => { await backend.claimOwner(user!.uid); setOwner(user!.uid); refreshOwner() }}>Soy el dueño de la app</button>
    </div>
  )
  if (!isOwner) return <p className="card mt-4">Solo el administrador puede ver esta página.</p>

  const makeLeader = async (p: Profile) => {
    const slug = slugify(prompt(`Código del líder para ${p.name} (irá en su enlace: …/r/código)`, slugify(p.name.split(' ')[0])) || '')
    if (!slug) return
    if (await backend.getLeader(slug)) return alert('Ese código ya existe, elige otro.')
    await backend.makeLeader(p, slug); load()
  }
  const shown = users.filter((u) => (u.name + ' ' + (u.email || '')).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-2xl font-extrabold">Administración</h1>
      <p className="text-sm text-mute">Para que alguien sea líder: que entre una vez a la app con Google, búscalo aquí y toca “Hacer líder”.</p>
      <input className="input" placeholder="Buscar por nombre o correo" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="space-y-2">
        {shown.map((u) => (
          <li key={u.uid} className="card flex items-center gap-3 py-3">
            <Avatar name={u.name} url={u.photoUrl} size={36} />
            <div className="min-w-0 flex-1"><p className="truncate font-semibold">{u.name}</p><p className="truncate text-xs text-mute">{u.email} {u.leaderSlug ? `· referido de ${u.leaderSlug}` : ''}</p></div>
            {u.role === 'leader' ? <span className="rounded-full bg-lime/15 px-2 py-1 text-xs text-lime">líder · {u.leaderOf}</span>
              : <button className="btn-ghost px-3 py-1.5 text-xs" onClick={() => makeLeader(u)}>Hacer líder</button>}
          </li>
        ))}
      </ul>
    </div>
  )
}
