export const waDigits = (n?: string) => (n || '').replace(/\D/g, '')
export const waLink = (num: string | undefined, text: string) =>
  waDigits(num) ? `https://wa.me/${waDigits(num)}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`
export const inviteUrl = (slug: string) => `${location.origin}${location.pathname}#/r/${slug}`
export const daysSince = (t?: number) => (t ? Math.floor((Date.now() - t) / 86400000) : 0)
export const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24)
export const agoText = (t?: number) => { const d = daysSince(t); return d === 0 ? 'activo hoy' : d === 1 ? 'hace 1 día' : `hace ${d} días` }
export const firstName = (s?: string) => (s || '').split(' ')[0]
