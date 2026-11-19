# Nexo Global — App de onboarding (Lovable + GitHub + Firebase)

**Objetivo:** que la persona que invita un líder abra su cuenta sola, paso a paso, y que el líder
tenga que intervenir solo cuando de verdad hace falta.

**Herramientas:** Lovable (diseño y cambios pidiéndolos en español) ⇄ GitHub (código, se sincroniza solo)
→ Firebase (inicio de sesión con Google, Firestore, Storage y Hosting).

> Lovable genera React + Vite, no Next.js. Para esta app no hace falta Next.js.

---

## 1. Cómo se vincula el referido al líder (un solo link)

Hoy, como muestra el tutorial "Crear cuenta en Nexo", el líder copia su **Referral Link** en Nexo
y lo manda por WhatsApp. El cliente abre ese link, se registra, y **Nexo ya lo deja asociado al líder**.
Eso no hay que cambiarlo: la app lo aprovecha.

**Flujo nuevo:**

1. El líder entra a la app una vez y guarda en su perfil:
   su nombre, su WhatsApp y **su Referral Link de Nexo**.
2. La app le da **un solo link para compartir**: `https://<app>.web.app/r/enrique`.
3. El cliente abre ese link → ve "Te invitó Enrique" con su foto → entra con Google.
   La app lo guarda como referido de Enrique.
4. En el paso 1 ("Crear cuenta en Nexo") el botón **"Crear mi cuenta"** abre el
   **Referral Link de Nexo de Enrique**. Así Nexo también lo deja asociado al líder, igual que hoy.

Resultado: el líder manda un solo link y el cliente queda asociado a él en Nexo y en la app.

**Si el cliente llegó solo con el link de Nexo** (sin pasar por la app): al entrar a la app le
pregunta "¿Quién te invitó?" y escribe el código del líder (`enrique`) o lo elige de una lista.

**Límite honesto:** Nexo, CopyX y TAG Markets no tienen una API pública que avise a la app cuando
se completa un paso. El cliente marca "¡Listo!" en cada paso y el líder puede confirmarlo con lo que
ve en IB Portal.

---

## 2. Lo que hace la app

1. **Mi camino**: el cliente ve sus pasos en orden, cada uno con su minitutorial animado
   (los de la página actual) y una casilla "¡Listo!". El avance queda guardado en la nube.
   1. Crear cuenta en Nexo (con el link del líder)
   2. Conectar la cuenta con CopyX
   3. Verificación KYC en TAG Markets
   4. Depósito (incluye los tutoriales de BIX: registro, Android/iOS, wallet → TAG)
   5. Conectarse con Luigi o Mario
2. **Botón "Me atasqué"** en cada paso: abre WhatsApp con el líder y el mensaje ya escrito:
   *"Hola Enrique, soy Ana. Estoy en el paso 3 (KYC TAG Markets): no me acepta la foto del reverso."*
   Además queda registrado para el panel del líder.
3. **Panel del líder**: lista de sus referidos con el paso en que va cada uno, quién pidió ayuda
   y quién lleva X días sin avanzar, con botón directo a WhatsApp de cada uno.
4. **Biblioteca**: todos los tutoriales sueltos, la Presentación Nexo Global y el
   Comparador "¿Reinvertir o retirar?" (con la referencia de Sara y la sección de riesgos).
5. **App instalable (PWA)**: se instala desde el navegador con ícono propio, sin tiendas.
6. **Rápida**: las ~148 imágenes y videos salen del archivo de 18 MB y pasan a Firebase Storage.

---

## 3. Firebase (lo haces tú en console.firebase.google.com)

1. Crear proyecto, por ejemplo `nexo-onboarding`. Google Analytics es opcional.
2. Agregar app web (`</>`), marca "Firebase Hosting" y copia el bloque `firebaseConfig`.
   No es secreto: va dentro de la app. La seguridad la dan las reglas.
3. Authentication → Comenzar → activa **Google**.
4. Firestore Database → modo producción → región `southamerica-east1` o `us-central1`.
5. Storage → activar.

### Datos

```
leaders/{slug}   { uid, name, whatsapp, nexoRefLink, photoUrl, active }
users/{uid}      { name, email, photoUrl, phone, role: "client"|"leader"|"admin",
                   leaderSlug, leaderOf?, steps: { cuenta: true, copyx: false, ... },
                   currentStep, lastActivityAt, createdAt }
help/{id}        { uid, name, leaderSlug, step, message, createdAt, resolved }
tutorials/{id}   contenido de los tutoriales (lo edita el admin)
```

### Reglas de Firestore

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function me()      { return get(/databases/$(db)/documents/users/$(request.auth.uid)).data; }
    function signedIn(){ return request.auth != null; }
    function isAdmin() { return signedIn() && me().role == 'admin'; }
    function leads(slug){ return signedIn() && me().role == 'leader' && me().leaderOf == slug; }

    match /leaders/{slug} {
      allow read: if true;                       // la página /r/enrique muestra nombre y foto
      allow update: if leads(slug) &&
        request.resource.data.diff(resource.data).affectedKeys()
          .hasOnly(['name','whatsapp','nexoRefLink','photoUrl']);
      allow create, delete: if isAdmin();
    }
    match /users/{uid} {
      allow read: if request.auth.uid == uid || isAdmin() || leads(resource.data.leaderSlug);
      allow create: if request.auth.uid == uid &&
        request.resource.data.role == 'client' && !('leaderOf' in request.resource.data);
      allow update: if (request.auth.uid == uid &&
          !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role','leaderOf']) &&
          (resource.data.leaderSlug == null ||
           request.resource.data.leaderSlug == resource.data.leaderSlug))
        || isAdmin();
    }
    match /help/{id} {
      allow create: if signedIn() && request.resource.data.uid == request.auth.uid;
      allow read: if signedIn() && (resource.data.uid == request.auth.uid ||
                     leads(resource.data.leaderSlug) || isAdmin());
      allow update: if leads(resource.data.leaderSlug) &&
        request.resource.data.diff(resource.data).affectedKeys().hasOnly(['resolved']);
    }
    match /tutorials/{id=**} { allow read: if true; allow write: if isAdmin(); }
  }
}
```

**Para crear un líder:** el admin crea `leaders/enrique` y en `users/{uid de Enrique}` pone
`role: "leader"` y `leaderOf: "enrique"`. Tu usuario: `role: "admin"` a mano en la consola la primera vez.

---

## 4. Lovable + GitHub (lo haces tú, unos 10 minutos)

1. En lovable.dev crea un proyecto con el **Prompt 1**.
2. En el proyecto: **GitHub → Connect** → deja que cree el repositorio y **dime cómo se llama**.
3. Con ese nombre pido permiso para escribir en él y yo hago la parte pesada:
   pasar los tutoriales y las imágenes, Firebase, reglas y PWA.
   Tú sigues ajustando lo visual en Lovable; los cambios de los dos se juntan en GitHub.

Si prefieres hacerlo todo tú en Lovable, aquí van los prompts en orden.

### Prompt 1 — Base
```
Crea "Nexo Global Onboarding", una app móvil (PWA) en español para que personas invitadas por un líder
abran su cuenta paso a paso. Diseño moderno, mobile-first, modo oscuro y claro, tipografía Inter,
botones grandes y textos simples. React + Vite + TypeScript + Tailwind + shadcn/ui + Framer Motion.
Rutas: "/" bienvenida, "/r/:slug" invitación del líder, "/camino" Mi camino, "/paso/:id" paso con
tutorial, "/biblioteca", "/presentacion", "/comparador", "/lider" panel del líder, "/admin".
Usa datos de ejemplo locales por ahora. Footer: "Contenido educativo. No es asesoría financiera."
```

### Prompt 2 — Firebase y login
```
Integra Firebase (SDK modular v10+). Crea src/lib/firebase.ts con esta configuración y exporta auth, db y storage:
<PEGA TU firebaseConfig>
Login solo con Google. Contexto AuthProvider con el usuario y su documento users/{uid}.
Al entrar por primera vez crea users/{uid} con role "client", name, email, photoUrl, createdAt
y leaderSlug tomado de localStorage "refLeader" si existe.
```

### Prompt 3 — Invitación del líder
```
Página /r/:slug: lee leaders/{slug} de Firestore y muestra "Te invitó {name}" con su foto,
guarda slug en localStorage "refLeader" y muestra el botón "Empezar con Google".
Si el usuario entra sin leaderSlug, muéstrale "¿Quién te invitó?" para escribir el código del líder
(validar que exista en leaders) antes de ver Mi camino.
```

### Prompt 4 — Mi camino
```
/camino: lista vertical de 5 pasos (cuenta, copyx, kyc, deposito, luigi-mario) con estado
(pendiente, en curso, listo), barra de progreso y el siguiente paso destacado.
/paso/:id: minitutorial (marco de teléfono con capturas y un resaltado animado sobre la zona a tocar,
botones Anterior/Siguiente), luego la casilla "¡Listo!" que guarda users/{uid}.steps.{id}=true,
currentStep y lastActivityAt.
En el paso "cuenta" el botón principal "Crear mi cuenta en Nexo" abre leaders/{leaderSlug}.nexoRefLink.
```

### Prompt 5 — Me atasqué
```
En cada paso, un botón flotante "Me atasqué". Abre un mini formulario con opciones rápidas según el paso
(ej. en KYC: "No acepta la foto", "No me llega el correo", "Otro") y un campo opcional.
Al enviar: crea un documento en "help" con uid, name, leaderSlug, step, message, createdAt, resolved:false,
y abre https://wa.me/{whatsapp del líder}?text= con el mensaje
"Hola {líder}, soy {nombre}. Estoy en el paso {n} ({título}): {mensaje}".
```

### Prompt 6 — Panel del líder
```
/lider (solo role "leader"): arriba su link para compartir https://{dominio}/r/{leaderOf} con botones
Copiar y Compartir por WhatsApp, y un formulario para editar su nombre, WhatsApp y Referral Link de Nexo.
Debajo, sus referidos (users donde leaderSlug == leaderOf): nombre, foto, paso actual, % de avance,
días sin actividad (rojo si > 3), y si tiene pedidos de ayuda abiertos. Filtros: "Necesitan ayuda",
"Estancados", "Terminados". Botón WhatsApp por persona y botón "Resuelto" en cada pedido de ayuda.
```

### Prompt 7 — Biblioteca, presentación y comparador
```
/biblioteca con todos los tutoriales, /presentacion con las diapositivas en carrusel, y /comparador
"¿Reinvertir o retirar las ganancias?": escenario configurable (capital, % por período, períodos,
% que se reinvierte), gráficas con Recharts, referencia histórica de Sara y sección fija
"Metodología y riesgos".
```

### Prompt 8 — PWA y publicación
```
Convierte la app en PWA con vite-plugin-pwa: manifest en español, íconos, modo standalone, caché offline
de las páginas, y un aviso "Instalar la app" en Android y una guía en iOS (Compartir → Agregar a inicio).
Añade firebase.json para Hosting (public: dist, rewrite de todo a /index.html) y un workflow de
GitHub Actions que en cada push a main haga build y publique en Firebase Hosting.
```

---

## Checklist

- [ ] Proyecto Firebase con Google, Firestore y Storage → pegarme el `firebaseConfig`
- [ ] Proyecto Lovable conectado a GitHub → decirme el nombre del repo
- [ ] Tu usuario como admin; Enrique (y otros) como líderes con su Referral Link de Nexo
- [ ] Tutoriales e imágenes pasados a la nueva app
- [ ] Publicación automática en Firebase Hosting
