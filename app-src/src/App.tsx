import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { SessionProvider, useSession } from './lib/session'
import { Shell } from './components/ui'
import Home from './pages/Home'
import Invite from './pages/Invite'
import Camino from './pages/Camino'
import Paso from './pages/Paso'
import Biblioteca from './pages/Biblioteca'
import Lider from './pages/Lider'
import Admin from './pages/Admin'
import InstallHint from './components/InstallHint'

function Guard({ children }: { children: JSX.Element }) {
  const { loading, user } = useSession()
  if (loading) return <div className="grid h-60 place-items-center text-mute">Cargando…</div>
  return user ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <SessionProvider>
      <HashRouter>
        <Shell>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/r/:slug" element={<Invite />} />
            <Route path="/biblioteca" element={<Biblioteca />} />
            <Route path="/camino" element={<Guard><Camino /></Guard>} />
            <Route path="/paso/:id" element={<Guard><Paso /></Guard>} />
            <Route path="/lider" element={<Guard><Lider /></Guard>} />
            <Route path="/admin" element={<Guard><Admin /></Guard>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <InstallHint />
        </Shell>
      </HashRouter>
    </SessionProvider>
  )
}
