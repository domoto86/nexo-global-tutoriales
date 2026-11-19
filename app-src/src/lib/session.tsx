import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { backend } from './backend'
import type { AuthUser, Leader, Profile } from './types'

const REF_KEY = 'refLeader'
export const getRef = () => { try { return localStorage.getItem(REF_KEY) } catch { return null } }
export const setRef = (s: string) => { try { localStorage.setItem(REF_KEY, s) } catch {} }

type S = { loading: boolean; user: AuthUser | null; profile: Profile | null; leader: Leader | null; isOwner: boolean; refreshOwner: () => void }
const Ctx = createContext<S>({ loading: true, user: null, profile: null, leader: null, isOwner: false, refreshOwner: () => {} })
export const useSession = () => useContext(Ctx)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [leader, setLeader] = useState<Leader | null>(null)
  const [owner, setOwner] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => backend.onAuth((u) => { setUser(u); setAuthReady(true); if (!u) setProfile(null) }), [])
  useEffect(() => {
    if (!user) return
    let unsub = () => {}
    let alive = true
    backend.ensureProfile(user, getRef()).then(() => { if (alive) unsub = backend.watchProfile(user.uid, setProfile) }).catch(console.error)
    return () => { alive = false; unsub() }
  }, [user])
  useEffect(() => {
    const slug = profile?.leaderSlug
    if (!slug) { setLeader(null); return }
    backend.getLeader(slug).then(setLeader).catch(() => setLeader(null))
  }, [profile?.leaderSlug, tick])
  useEffect(() => { if (user) backend.getOwnerUid().then(setOwner).catch(() => setOwner(null)) }, [user, tick])

  const loading = !authReady || (!!user && !profile)
  return (
    <Ctx.Provider value={{ loading, user, profile, leader, isOwner: !!user && owner === user.uid, refreshOwner: () => setTick((t) => t + 1) }}>
      {children}
    </Ctx.Provider>
  )
}
