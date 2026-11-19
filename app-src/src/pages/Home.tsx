import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Avatar, Disclaimer, GoogleButton } from '../components/ui'
import { backend } from '../lib/backend'
import { getRef, useSession } from '../lib/session'
import type { Leader } from '../lib/types'
import { steps } from '../data/content'

export default function Home() {
  const { loading, user, profile } = useSession()
  const [inviter, setInviter] = useState<Leader | null>(null)
  useEffect(() => { const r = getRef(); if (r) backend.getLeader(r).then(setInviter) }, [])
  if (!loading && user) return <Navigate to={profile?.role === 'leader' ? '/lider' : '/camino'} replace />
  return (
    <div className="pt-6">
      {inviter && (
        <div className="card mb-5 flex items-center gap-3">
          <Avatar name={inviter.name} url={inviter.photoUrl} size={48} />
          <div><p className="text-sm text-mute">Te invitó</p><p className="font-semibold">{inviter.name}</p></div>
        </div>
      )}
      <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
        Abre tu cuenta en <span className="text-lime">Nexo Global</span>, paso a paso.
      </h1>
      <p className="mt-3 text-lg text-mute">Cinco pasos con su tutorial. Si te atascas, tu líder se entera con un toque.</p>
      <ol className="mt-6 space-y-2">
        {steps.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3 text-sm">
            <span className="grid h-7 w-7 place-items-center rounded-full border border-line text-lime">{i + 1}</span>{s.title}
          </li>
        ))}
      </ol>
      <div className="mt-8 space-y-3">
        <GoogleButton label="Empezar con Google" />
        <Link to="/biblioteca" className="btn-ghost w-full">Solo quiero ver los tutoriales</Link>
      </div>
      <Disclaimer />
    </div>
  )
}
