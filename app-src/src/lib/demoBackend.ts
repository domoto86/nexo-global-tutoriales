// Modo demostración: todo se guarda en este navegador. Sirve para ver la app antes de conectar Firebase.
import type { AuthUser, Backend, HelpRequest, Leader, Profile } from './types'

type DB = { me: AuthUser | null; owner: string | null; users: Record<string, Profile>; leaders: Record<string, Leader>; help: HelpRequest[] }
const KEY = 'nexo-demo-db-v1'
const day = 86400000
function seed(): DB {
  const t = Date.now()
  const mk = (uid: string, name: string, n: number, ago: number): Profile => ({
    uid, name, role: 'client', leaderSlug: 'demo', createdAt: t - 9 * day, lastActivityAt: t - ago * day,
    steps: Object.fromEntries(['cuenta', 'copyx', 'kyc', 'deposito', 'estrategia'].slice(0, n).map((s) => [s, true])),
    currentStep: ['cuenta', 'copyx', 'kyc', 'deposito', 'estrategia', 'fin'][n],
  })
  return {
    me: null, owner: null,
    leaders: { demo: { slug: 'demo', uid: 'lider-demo', name: 'Líder de ejemplo', whatsapp: '', nexoRefLink: 'https://nexo.ibportal.io/' } },
    users: {
      a: mk('a', 'Ana Gómez', 2, 0.2), b: mk('b', 'Carlos Ruiz', 0, 5), c: mk('c', 'Lucía Pérez', 5, 1), d: mk('d', 'Mateo Díaz', 3, 4),
    },
    help: [{ id: 'h1', uid: 'a', name: 'Ana Gómez', leaderSlug: 'demo', step: 'kyc', message: 'No me acepta la foto del documento', createdAt: t - 3600000, resolved: false }],
  }
}
function load(): DB { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s) } catch {} return seed() }

export function createDemoBackend(): Backend {
  let db = load()
  const subs = new Set<() => void>()
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch {} subs.forEach((f) => f()) }
  const sub = (f: () => void) => { subs.add(f); f(); return () => { subs.delete(f) } }
  const authSubs = new Set<(u: AuthUser | null) => void>()

  return {
    mode: 'demo',
    onAuth(cb) { authSubs.add(cb); cb(db.me); return () => { authSubs.delete(cb) } },
    async signIn() {
      const name = window.prompt('Modo demostración: escribe tu nombre')?.trim()
      if (!name) return
      db.me = { uid: 'yo-' + name.toLowerCase().replace(/\W+/g, '-'), name }
      save(); authSubs.forEach((f) => f(db.me))
    },
    async signOut() { db.me = null; save(); authSubs.forEach((f) => f(null)) },
    async getLeader(slug) { return db.leaders[slug] || null },
    async saveLeader(slug, data) { db.leaders[slug] = { ...db.leaders[slug], ...data, slug }; save() },
    async ensureProfile(u, refSlug) {
      let p = db.users[u.uid]
      if (!p) {
        p = { uid: u.uid, name: u.name, role: 'client', steps: {}, currentStep: 'cuenta', createdAt: Date.now(), lastActivityAt: Date.now(),
          leaderSlug: refSlug && db.leaders[refSlug] ? refSlug : null }
        db.users[u.uid] = p; save()
      } else if (!p.leaderSlug && refSlug && db.leaders[refSlug]) { p.leaderSlug = refSlug; save() }
      return p
    },
    watchProfile(uid, cb) { return sub(() => cb(db.users[uid] ? { ...db.users[uid] } : null)) },
    async setLeaderSlug(uid, slug) { db.users[uid].leaderSlug = slug; save() },
    async setPhone(uid, phone) { db.users[uid].phone = phone; save() },
    async setStep(uid, stepId, done, nextStep) {
      const p = db.users[uid]; p.steps = { ...p.steps, [stepId]: done }; p.currentStep = nextStep; p.lastActivityAt = Date.now(); save()
    },
    async createHelp(h) { db.help.unshift({ ...h, id: 'h' + Date.now(), createdAt: Date.now(), resolved: false }); save() },
    watchReferrals(slug, cb) { return sub(() => cb(Object.values(db.users).filter((u) => u.leaderSlug === slug))) },
    watchHelp(slug, cb) { return sub(() => cb(db.help.filter((h) => h.leaderSlug === slug))) },
    async resolveHelp(id) { const h = db.help.find((x) => x.id === id); if (h) h.resolved = true; save() },
    async getOwnerUid() { return db.owner },
    async claimOwner(uid) { db.owner = uid; save() },
    async listUsers() { return Object.values(db.users) },
    async makeLeader(p, slug) {
      db.leaders[slug] = { slug, uid: p.uid, name: p.name, whatsapp: '', nexoRefLink: '' }
      db.users[p.uid] = { ...db.users[p.uid], role: 'leader', leaderOf: slug }; save()
    },
  }
}
export function resetDemo() { try { localStorage.removeItem(KEY) } catch {} location.reload() }
