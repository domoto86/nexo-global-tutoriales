import { useEffect, useState } from 'react'

// Aviso para instalar la app en el celular (Android: botón; iPhone: instrucciones)
export default function InstallHint() {
  const [evt, setEvt] = useState<any>(null)
  const [show, setShow] = useState(false)
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone
  useEffect(() => {
    let dismissed = false
    try { dismissed = localStorage.getItem('installHintDismissed') === '1' } catch {}
    if (standalone || dismissed) return
    const h = (e: Event) => { e.preventDefault(); setEvt(e); setShow(true) }
    window.addEventListener('beforeinstallprompt', h)
    if (isIos) setTimeout(() => setShow(true), 2500)
    return () => window.removeEventListener('beforeinstallprompt', h)
  }, [])
  if (!show) return null
  const close = () => { setShow(false); try { localStorage.setItem('installHintDismissed', '1') } catch {} }
  return (
    <div className="fixed inset-x-3 bottom-36 z-30 mx-auto max-w-xl rounded-2xl border border-lime/40 bg-panel2 p-4 shadow-2xl">
      <div className="flex items-start gap-3">
        <img src="icon-192.png" alt="" className="h-11 w-11 rounded-xl" />
        <div className="flex-1 text-sm">
          <b>Instala la app en tu celular</b>
          <p className="text-mute">
            {isIos ? <>Toca <b>Compartir</b> ⬆️ y luego <b>“Agregar a inicio”</b>.</> : 'Tendrás tu camino a un toque, sin tiendas de apps.'}
          </p>
        </div>
        <button onClick={close} className="text-mute" aria-label="Cerrar">✕</button>
      </div>
      {evt && <button className="btn-lime mt-3 w-full" onClick={async () => { evt.prompt(); await evt.userChoice; close() }}>Instalar</button>}
    </div>
  )
}
