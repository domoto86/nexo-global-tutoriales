import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth'
import {
  addDoc, collection, doc, getDoc, getDocs, getFirestore, onSnapshot, query, setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore'
import type { AuthUser, Backend, HelpRequest, Leader, Profile } from './types'

export function createFirebaseBackend(config: Record<string, string>): Backend {
  const app = initializeApp(config)
  const auth = getAuth(app)
  const db = getFirestore(app)
  const now = () => Date.now()
  const toProfile = (uid: string, d: any): Profile => ({ uid, steps: {}, role: 'client', name: '', ...d })

  return {
    mode: 'firebase',
    onAuth(cb) {
      return onAuthStateChanged(auth, (u) =>
        cb(u ? { uid: u.uid, name: u.displayName || u.email || 'Sin nombre', email: u.email || undefined, photoUrl: u.photoURL || undefined } : null),
      )
    },
    async signIn() {
      const provider = new GoogleAuthProvider()
      try { await signInWithPopup(auth, provider) } catch (e: any) {
        if (String(e?.code).includes('popup')) await signInWithRedirect(auth, provider); else throw e
      }
    },
    signOut: () => signOut(auth),
    async getLeader(slug) {
      const s = await getDoc(doc(db, 'leaders', slug))
      return s.exists() ? ({ slug, ...(s.data() as any) } as Leader) : null
    },
    async saveLeader(slug, data) {
      const { slug: _s, uid: _u, ...rest } = data as any
      await updateDoc(doc(db, 'leaders', slug), rest)
    },
    async ensureProfile(u: AuthUser, refSlug) {
      const ref = doc(db, 'users', u.uid)
      const s = await getDoc(ref)
      if (s.exists()) {
        const p = toProfile(u.uid, s.data())
        if (!p.leaderSlug && refSlug && (await this.getLeader(refSlug))) {
          await updateDoc(ref, { leaderSlug: refSlug }); p.leaderSlug = refSlug
        }
        return p
      }
      const validRef = refSlug && (await this.getLeader(refSlug)) ? refSlug : null
      const p = { name: u.name, email: u.email || '', photoUrl: u.photoUrl || '', role: 'client', leaderSlug: validRef,
        steps: {}, currentStep: 'cuenta', createdAt: now(), lastActivityAt: now() }
      await setDoc(ref, p)
      return toProfile(u.uid, p)
    },
    watchProfile(uid, cb) {
      return onSnapshot(doc(db, 'users', uid), (s) => cb(s.exists() ? toProfile(uid, s.data()) : null))
    },
    async setLeaderSlug(uid, slug) { await updateDoc(doc(db, 'users', uid), { leaderSlug: slug }) },
    async setPhone(uid, phone) { await updateDoc(doc(db, 'users', uid), { phone }) },
    async setStep(uid, stepId, done, nextStep) {
      await updateDoc(doc(db, 'users', uid), { [`steps.${stepId}`]: done, currentStep: nextStep, lastActivityAt: now() })
    },
    async createHelp(h) {
      await addDoc(collection(db, 'help'), { ...h, createdAt: now(), resolved: false })
      await updateDoc(doc(db, 'users', h.uid), { lastActivityAt: now() })
    },
    watchReferrals(slug, cb) {
      return onSnapshot(query(collection(db, 'users'), where('leaderSlug', '==', slug)), (s) =>
        cb(s.docs.map((d) => toProfile(d.id, d.data()))))
    },
    watchHelp(slug, cb) {
      return onSnapshot(query(collection(db, 'help'), where('leaderSlug', '==', slug)), (s) =>
        cb(s.docs.map((d) => ({ id: d.id, ...(d.data() as any) }) as HelpRequest).sort((a, b) => b.createdAt - a.createdAt)))
    },
    async resolveHelp(id) { await updateDoc(doc(db, 'help', id), { resolved: true }) },
    async getOwnerUid() {
      const s = await getDoc(doc(db, 'config', 'owner'))
      return s.exists() ? (s.data() as any).uid : null
    },
    async claimOwner(uid) { await setDoc(doc(db, 'config', 'owner'), { uid, claimedAt: now() }) },
    async listUsers() {
      const s = await getDocs(collection(db, 'users'))
      return s.docs.map((d) => toProfile(d.id, d.data()))
    },
    async makeLeader(p, slug) {
      const b = writeBatch(db)
      b.set(doc(db, 'leaders', slug), { uid: p.uid, name: p.name, photoUrl: p.photoUrl || '', whatsapp: '', nexoRefLink: '' })
      b.update(doc(db, 'users', p.uid), { role: 'leader', leaderOf: slug })
      await b.commit()
    },
  }
}
