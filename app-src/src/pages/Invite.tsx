import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Avatar, Disclaimer, GoogleButton } from '../components/ui'
import { backend } from '../lib/backend'
import { setRef, useSession } from '../lib/session'
import type { Leader } from '../lib/types'

export default function Invite() {
  const { slug = '' } = useParams()
  const { user, profile } = useSession()
  const [leader, setLeader] = useState<Leader | null | undefined>(undefined)
  useEffect(() => {
    backend.getLeader(slug).then((l) => { setLeader(l); if (l) setRef(slug) }).catch(() => setLeader(null))
  }, [slug])
  useEffect(() => {
    if (user && profile && !profile.leaderSlug && leader) backend.setLeaderSlug(user.uid, slug)
  }, [user, profile, leader])
  if (user && profile) return <Navigate to="/camino" replace />
  if (leader === undefined) return <div className="grid h-60 place-items-center text-mute">Cargando…</div>
  if (!leader) return <div className="card mt-8">Este enlace de invitación no existe. Pídele a tu líder que te lo envíe de nuevo.</div>
  return (
    <div className="pt-8 text-center">
      <div className="mx-auto w-fit"><Avatar name={leader.name} url={leader.photoUrl} size={96} /></div>
      <p className="mt-4 text-mute">Te invitó</p>
      <h1 className="text-3xl font-extrabold">{leader.name}</h1>
      <p className="mx-auto mt-4 max-w-sm text-lg text-mute">
        Te va a acompañar a abrir tu cuenta en Nexo Global. Entra con Google y sigue tu camino de 5 pasos.
      </p>
      <div className="mt-8"><GoogleButton label="Empezar con Google" /></div>
      <Disclaimer />
    </div>
  )
}
