export type Role = 'client' | 'leader'
export type Profile = {
  uid: string
  name: string
  email?: string
  photoUrl?: string
  phone?: string
  role: Role
  leaderSlug?: string | null
  leaderOf?: string | null
  steps: Record<string, boolean>
  currentStep?: string
  lastActivityAt?: number
  createdAt?: number
}
export type Leader = { slug: string; uid?: string; name: string; whatsapp?: string; nexoRefLink?: string; photoUrl?: string }
export type HelpRequest = {
  id: string; uid: string; name: string; leaderSlug: string; step: string; message: string; createdAt: number; resolved: boolean
}
export type AuthUser = { uid: string; name: string; email?: string; photoUrl?: string }

export interface Backend {
  mode: 'firebase' | 'demo'
  onAuth(cb: (u: AuthUser | null) => void): () => void
  signIn(): Promise<void>
  signOut(): Promise<void>
  getLeader(slug: string): Promise<Leader | null>
  saveLeader(slug: string, data: Partial<Leader>): Promise<void>
  ensureProfile(u: AuthUser, refSlug: string | null): Promise<Profile>
  watchProfile(uid: string, cb: (p: Profile | null) => void): () => void
  setLeaderSlug(uid: string, slug: string): Promise<void>
  setPhone(uid: string, phone: string): Promise<void>
  setStep(uid: string, stepId: string, done: boolean, nextStep: string): Promise<void>
  createHelp(h: Omit<HelpRequest, 'id' | 'createdAt' | 'resolved'>): Promise<void>
  watchReferrals(slug: string, cb: (list: Profile[]) => void): () => void
  watchHelp(slug: string, cb: (list: HelpRequest[]) => void): () => void
  resolveHelp(id: string): Promise<void>
  getOwnerUid(): Promise<string | null>
  claimOwner(uid: string): Promise<void>
  listUsers(): Promise<Profile[]>
  makeLeader(p: Profile, slug: string): Promise<void>
}
