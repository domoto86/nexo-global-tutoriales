import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useSession } from '../lib/session'
import { backend } from '../lib/backend'
import { resetDemo } from '../lib/demoBackend'

export function Avatar({ name, url, size = 40 }: { name?: string; url?: string; size?: number }) {
  const ini = (name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  return url ? (
    <img src={url} alt="" referrerPolicy="no-referrer" className="rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <div className="grid place-items-center rounded-full bg-lime/15 font-bold text-lime" style={{ width: size, height: size, fontSize: size * 0.38 }}>{ini}</div>
  )
}

export function Progress({ value }: { value: number }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink">
      <div className="h-full rounded-full bg-lime transition-all duration-700" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  )
}

export function GoogleButton({ label = 'Entrar con Google' }: { label?: string }) {
  return (
    <button className="btn-lime w-full" onClick={() => backend.signIn().catch((e) => alert('No se pudo iniciar sesión: ' + e.message))}>
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden><path fill="#07110b" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/></svg>
      {label}
    </button>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const { user, profile, isOwner } = useSession()
  const tabs = [
    { to: '/camino', label: 'Mi camino', icon: 'M4 19c4-1 3-6 8-7s4-6 8-7' },
    { to: '/biblioteca', label: 'Tutoriales', icon: 'M4 5h7v14H4zM13 5h7v14h-7z' },
    ...(profile?.role === 'leader' ? [{ to: '/lider', label: 'Mis referidos', icon: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8 0a3 3 0 1 0 0-6M2 20c0-3 3-5 6-5s6 2 6 5m2-5c3 0 6 2 6 5' }] : []),
    ...(isOwner ? [{ to: '/admin', label: 'Admin', icon: 'M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z' }] : []),
  ]
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      {backend.mode === 'demo' && (
        <div className="flex items-center justify-between gap-2 bg-amber-400/15 px-4 py-1.5 text-xs text-amber-200">
          <span>Modo demostración · los datos se guardan solo en este dispositivo</span>
          <button className="underline" onClick={resetDemo}>Reiniciar</button>
        </div>
      )}
      <header className="flex items-center justify-between px-4 pt-4 pb-2">
        <NavLink to="/" className="flex items-center gap-2 font-bold tracking-tight">
          <img src="icon.svg" alt="" className="h-8 w-8" /> Nexo Global
        </NavLink>
        {user && (
          <button onClick={() => confirm('¿Cerrar sesión?') && backend.signOut()} className="flex items-center gap-2 text-sm text-mute">
            <Avatar name={user.name} url={user.photoUrl} size={30} />
          </button>
        )}
      </header>
      <main className="flex-1 px-4 pb-28">{children}</main>
      {user && (
        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ink/95 backdrop-blur" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="mx-auto flex max-w-xl">
            {tabs.map((t) => (
              <NavLink key={t.to} to={t.to} className={({ isActive }) => `flex flex-1 flex-col items-center gap-1 py-2.5 text-xs ${isActive ? 'text-lime' : 'text-mute'}`}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={t.icon} /></svg>
                {t.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  )
}

export const Disclaimer = () => (
  <p className="mt-8 text-center text-xs text-mute/70">Contenido educativo. No es asesoría financiera. Invertir implica riesgo de pérdida.</p>
)
