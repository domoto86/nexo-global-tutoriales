// Tutoriales de la página original (../index.html?t=NN abre cada uno directamente)
export const tutorialUrl = (n: string) => `../index.html?t=${n}`
export const legacyUrl = (hash: string) => `../index.html#${hash}`

export type Tutorial = { n: string; title: string; desc: string }
export const tutorials: Tutorial[] = [
  { n: '01', title: 'Crear cuenta en Nexo', desc: 'Desde el enlace de invitación hasta verificar tu correo.' },
  { n: '02', title: 'Conectar tu cuenta con CopyX', desc: 'Inicia sesión en IB Portal, encuentra CopyX y vincula tu cuenta.' },
  { n: '03', title: 'Verificación KYC en TAG Markets', desc: 'Fotos de tu documento y verificación de cara.' },
  { n: '04', title: 'Cómo realizar un depósito', desc: 'Elige el importe y revisa los métodos de pago.' },
  { n: '05', title: 'Conectarte con Luigi o Mario', desc: 'Busca la estrategia y conéctate desde CopyX.' },
  { n: '06', title: 'Cómo reinvertir tus ganancias', desc: 'Reinvest desde Follower Hub.' },
  { n: '07', title: 'Cómo retirar tus ganancias', desc: 'Retira solo lo que has ganado.' },
  { n: '08', title: 'Cómo retirar tu depósito', desc: 'Saca tu capital de la estrategia.' },
  { n: '09', title: 'Descargar BIX en iPhone', desc: 'Instala la wallet BIX desde App Store.' },
  { n: '10', title: 'Instalar BIX en Android', desc: 'Instala la wallet BIX desde Play Store.' },
  { n: '11', title: 'Registrarte en BIX', desc: 'Crea tu cuenta en la wallet.' },
  { n: '12', title: 'Integrar tu wallet BIX a TAG', desc: 'Conecta BIX con TAG Markets para depositar.' },
]
export const tutorialByN = (n: string) => tutorials.find((t) => t.n === n)!

export type Step = {
  id: string
  title: string
  short: string
  why: string
  tutorial: string
  extras?: string[]
  stuck: string[]
}

// "Mi camino": los 5 pasos del onboarding
export const steps: Step[] = [
  {
    id: 'cuenta', title: 'Crear tu cuenta en Nexo', short: 'Cuenta Nexo', tutorial: '01',
    why: 'Usa el botón verde: abre el enlace de tu líder y así tu cuenta queda asociada a él.',
    stuck: ['No me llega el correo de verificación', 'El enlace no abre', 'No sé qué poner en un campo'],
  },
  {
    id: 'copyx', title: 'Conectar tu cuenta con CopyX', short: 'CopyX', tutorial: '02',
    why: 'Usa la misma contraseña de Nexo cuando CopyX te la pida.',
    stuck: ['No encuentro CopyX en Servicios', 'Me dice que la contraseña es incorrecta', 'Se quedó cargando la sincronización'],
  },
  {
    id: 'kyc', title: 'Verificar tu identidad (KYC) en TAG Markets', short: 'KYC', tutorial: '03',
    why: 'Ten a mano tu documento y buena luz. La revisión puede tardar unas horas.',
    stuck: ['No me acepta la foto del documento', 'No me acepta la foto de la cara', 'Me rechazaron la verificación'],
  },
  {
    id: 'deposito', title: 'Hacer tu primer depósito', short: 'Depósito', tutorial: '04', extras: ['09', '10', '11', '12'],
    why: 'Si depositas con la wallet BIX, primero mira los tutoriales de BIX de abajo.',
    stuck: ['No sé qué método de pago usar', 'El depósito no aparece', 'Problema con la wallet BIX'],
  },
  {
    id: 'estrategia', title: 'Conectarte con Luigi o Mario', short: 'Estrategia', tutorial: '05',
    why: 'Tu líder te dirá cuánto asignar a cada estrategia.',
    stuck: ['No encuentro a Luigi o Mario', 'No sé cuánto asignar', 'No me deja conectar'],
  },
]
export const stepById = (id: string) => steps.find((s) => s.id === id)
