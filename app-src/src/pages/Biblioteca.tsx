import { legacyUrl, tutorialUrl, tutorials } from '../data/content'
import { Disclaimer } from '../components/ui'

export default function Biblioteca() {
  return (
    <div className="pt-2">
      <h1 className="text-2xl font-extrabold">Tutoriales</h1>
      <p className="text-mute">Todos los tutoriales interactivos de Nexo Global.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <a href={legacyUrl('presentacion')} target="_blank" rel="noreferrer" className="card bg-panel2">
          <span className="text-2xl">📊</span><p className="mt-2 font-semibold">Presentación</p><p className="text-xs text-mute">Qué es Nexo Global</p>
        </a>
        <a href={legacyUrl('comparador')} target="_blank" rel="noreferrer" className="card bg-panel2">
          <span className="text-2xl">📈</span><p className="mt-2 font-semibold">Comparador</p><p className="text-xs text-mute">¿Reinvertir o retirar?</p>
        </a>
      </div>
      <div className="mt-4 space-y-2">
        {tutorials.map((t) => (
          <a key={t.n} href={tutorialUrl(t.n)} target="_blank" rel="noreferrer" className="card flex items-center gap-3 py-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime/15 text-sm font-bold text-lime">{t.n}</span>
            <span className="flex-1"><span className="block font-semibold">{t.title}</span><span className="text-xs text-mute">{t.desc}</span></span>
            <span className="text-mute">↗</span>
          </a>
        ))}
      </div>
      <Disclaimer />
    </div>
  )
}
