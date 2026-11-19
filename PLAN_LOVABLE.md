# Nexo Global Academy — Plan para Lovable + GitHub + Firebase

Basado en lo que hay hoy en `domoto86/nexo-global-tutoriales` (`index.html`, V1.56):
un solo archivo de 18 MB con todas las imágenes incrustadas, que contiene:

- **Hub "Explora Nexo Global"** con 3 entradas: Tutoriales, Presentación, Comparador.
- **5 tutoriales interactivos** (simulación de pantallas en un "teléfono", con pasos animados):
  1. Crear cuenta en Nexo (Sign Up → Verify → email)
  2. Conectar tu cuenta con CopyX
  3. Verificación KYC en TAG Markets (fotos de documento y cara)
  4. Cómo realizar un depósito
  5. Conectarte con Luigi o Mario (Reinvest, Details, Performance)
- **Presentación Nexo Global** (diapositivas).
- **Comparador "¿Reinvertir o retirar las ganancias?"** con referencia histórica de Sara,
  escenario configurable, gráficas y sección de metodología y riesgos.
- Cierre de cada tutorial con "¡Ahora hazlo tú / desde tu celular!".

---

## 0. Decisión importante: Lovable no genera Next.js

Lovable crea proyectos **React + Vite + TypeScript + Tailwind + shadcn/ui**. No hace Next.js.

| Opción | Cuándo |
|---|---|
| **A. Lovable (Vite + React) + Firebase** — recomendada | Quieres editar con prompts visuales y verlo en vivo. Para este sitio (tutoriales, comparador, login, progreso) no necesitas nada exclusivo de Next.js. |
| B. Next.js en GitHub, trabajado con Claude Code | Necesitas SSR/SEO fuerte o API routes. Aquí Lovable no aplica; se construye en el repo directamente. |

El resto de este plan asume la **opción A**. El flujo es:

```
Lovable  ⇄  GitHub (repo nuevo, sync en ambos sentidos)  →  Firebase (Auth, Firestore, Storage, Hosting)
```

---

## 1. Preparar Firebase (10 min, en console.firebase.google.com)

1. Crear proyecto `nexo-global-academy`.
2. **Authentication** → activar *Email/Password* y *Google*.
3. **Firestore Database** → crear en modo producción (región `us-east1` o la más cercana).
4. **Storage** → activar (aquí van las imágenes que hoy están incrustadas en el HTML).
5. **Configuración del proyecto → Tus apps → Web** → registrar app y copiar el objeto `firebaseConfig`.
   - Esa config web **no es secreta** (va en el navegador siempre); la seguridad la dan las *Rules* del paso 6.
6. Pegar estas reglas:

**Firestore rules**
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function isAdmin() {
      return request.auth != null &&
        get(/databases/$(db)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    match /tutorials/{id}        { allow read: if true; allow write: if isAdmin(); }
    match /tutorials/{id}/steps/{s} { allow read: if true; allow write: if isAdmin(); }
    match /slides/{id}           { allow read: if true; allow write: if isAdmin(); }
    match /users/{uid} {
      allow read: if request.auth.uid == uid || isAdmin();
      allow create: if request.auth.uid == uid && !('role' in request.resource.data);
      allow update: if request.auth.uid == uid &&
        !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role']);
      match /progress/{tid}  { allow read, write: if request.auth.uid == uid; }
      match /scenarios/{sid} { allow read, write: if request.auth.uid == uid; }
    }
  }
}
```

**Storage rules**
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /public/{all=**} { allow read: if true; allow write: if request.auth != null &&
      firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.role == 'admin'; }
  }
}
```

7. Para hacerte admin: después de registrarte en la app, en Firestore abre `users/{tu uid}` y añade a mano `role: "admin"`.

---

## 2. Conectar Lovable con GitHub

1. En lovable.dev → **New project** → pega el **Prompt 1** de abajo.
2. Cuando exista el proyecto: **Settings → GitHub → Connect** → autoriza tu cuenta `domoto86` → *Create repository* (ej. `nexo-global-academy`).
3. Desde ahí, cada cambio en Lovable hace commit en `main`, y cada push a `main` aparece en Lovable.
   - Trabaja en ramas solo desde fuera de Lovable; Lovable sincroniza la rama por defecto.
4. El repo actual `nexo-global-tutoriales` queda como referencia/legado (no lo borres).

---

## 3. Prompts para Lovable (pegar uno por uno, en orden)

> Consejo: un prompt por mensaje. Revisa la vista previa antes de pasar al siguiente.

### Prompt 1 — Base y diseño
```
Crea "Nexo Global Academy", un centro interactivo de tutoriales en español (con opción de inglés más adelante).
Stack: React + Vite + TypeScript + Tailwind + shadcn/ui + React Router + Framer Motion + Recharts.
Diseño moderno, oscuro por defecto con modo claro, acentos en verde/azul, tipografía Inter, mobile-first.
Rutas:
- "/" Hub con 3 tarjetas grandes: Tutoriales, Presentación Nexo Global, Comparador de estrategias.
- "/tutoriales" lista de tutoriales con progreso.
- "/tutoriales/:slug" reproductor de tutorial.
- "/presentacion" diapositivas.
- "/comparador" simulador reinvertir vs retirar.
- "/login", "/perfil", "/admin".
Header con logo, navegación y botón de iniciar sesión. Footer con aviso de riesgo:
"Contenido educativo. No es asesoría financiera. Las rentabilidades pasadas no garantizan resultados futuros."
Por ahora usa datos de ejemplo locales en src/data/.
```

### Prompt 2 — Firebase
```
Integra Firebase usando el SDK modular v10+ (npm "firebase").
Crea src/lib/firebase.ts que inicialice la app con esta configuración y exporte auth, db (Firestore) y storage:
<PEGA AQUÍ TU firebaseConfig>
Crea un AuthProvider con React context: usuario actual, loading, loginEmail, registerEmail, loginGoogle, logout.
Al registrarse por primera vez, crea el documento users/{uid} con { displayName, email, createdAt, lang: "es" } (sin campo role).
Lee users/{uid}.role para saber si es admin.
Página /login con pestañas Iniciar sesión / Crear cuenta y botón "Continuar con Google".
Protege /perfil (requiere login) y /admin (requiere role == "admin").
```

### Prompt 3 — Modelo de datos y reproductor de tutoriales
```
Modelo en Firestore:
tutorials/{slug}: { title, description, order, icon, coverUrl, durationMin, published }
tutorials/{slug}/steps/{stepId}: { order, title, text, imageUrl, highlight: { x, y, w, h } (porcentajes), action: "tap"|"type"|"info", typedText? }
users/{uid}/progress/{slug}: { completedSteps: string[], completed: boolean, updatedAt }

Reproductor /tutoriales/:slug:
- Marco de teléfono centrado que muestra imageUrl del paso actual.
- Un recuadro animado (Framer Motion) resalta la zona "highlight" con un pulso y un dedo/cursor que simula el toque; si action == "type" se anima la escritura de typedText.
- Panel lateral (abajo en móvil) con la lista de pasos, texto del paso y botones Anterior / Siguiente / Reproducir automático / Reiniciar.
- Barra de progreso. Guardar el progreso en Firestore si hay sesión, si no en localStorage.
- Pantalla final "¡Listo! Ahora hazlo tú" con botón "Abrir en mi celular" que muestra un código QR de la URL actual (usa la librería qrcode.react).
La página /tutoriales muestra las tarjetas ordenadas por "order" con su % completado.
```

### Prompt 4 — Contenido inicial (los 5 tutoriales)
```
Crea un script de "seed" en /admin (botón "Cargar contenido inicial", solo admin) que cree estos tutoriales con pasos de ejemplo:
1. crear-cuenta-nexo — "Crear cuenta en Nexo": Sign Up, verificación de correo, "Check your email", verificación completada.
2. conectar-copyx — "Conectar tu cuenta con CopyX": iniciar sesión, Servicios, COPY:X, Register to CopyX, aviso "Importante: misma contraseña", Syncing, Sync Successful.
3. kyc-tag-markets — "Verificación KYC en TAG Markets": Identity Verification, foto frente, foto reverso, Face Verification ("Mira de frente"), Verification submitted.
4. deposito — "Cómo realizar un depósito": login, wallet, My wallet balances, modal de depósito, confirmación.
5. luigi-mario — "Conectarte con Luigi o Mario": buscar la tarjeta de Luigi, Details, Performance, Reinvest; repetir para Mario.
Usa imágenes placeholder; luego las reemplazaré desde el panel admin.
```

### Prompt 5 — Panel de administración
```
En /admin crea un CMS sencillo:
- Lista de tutoriales (crear, editar, publicar/ocultar, reordenar con drag & drop).
- Editor de pasos: subir imagen a Firebase Storage en public/tutorials/{slug}/, y sobre la imagen dibujar con el ratón el rectángulo "highlight" (guardar en porcentajes). Campos título, texto, acción, texto a escribir.
- Vista previa en vivo del paso dentro del marco de teléfono.
- Sección "Presentación": gestionar slides/{id} { order, title, body, imageUrl }.
```

### Prompt 6 — Presentación
```
/presentacion: carrusel de diapositivas a pantalla completa leyendo la colección "slides" ordenada por "order".
Navegación con flechas, teclado y swipe en móvil, indicador de página, modo pantalla completa.
```

### Prompt 7 — Comparador de estrategias
```
/comparador "¿Reinvertir o retirar las ganancias?":
- Sección "Referencia histórica: Sara" con un caso de ejemplo editable en src/data/sara.ts (capital inicial, rendimiento por período, fechas).
- "Configura tu escenario": capital inicial, rendimiento % por período, número de períodos, frecuencia (semanal/mensual), % de ganancias que se reinvierte (0–100), meta opcional.
- "Cómo evoluciona tu dinero": gráfica de líneas (Recharts) comparando 100% reinvertir vs 100% retirar vs mezcla elegida.
- "Ganancias por período": gráfica de barras y tabla.
- Tarjeta "días para llegar a la meta".
- Botón "Guardar escenario" en users/{uid}/scenarios (requiere login) y lista de escenarios guardados en /perfil.
- Sección fija "Metodología y riesgos" explicando que es una simulación con rendimiento constante, que los resultados reales varían y que se puede perder capital.
```

### Prompt 8 — Perfil, pulido y despliegue
```
/perfil: nombre, foto, idioma, progreso de cada tutorial y escenarios guardados.
Añade i18n (es/en) con react-i18next, empezando por los textos de la interfaz.
Añade firebase.json para Firebase Hosting con "public": "dist" y rewrite de todas las rutas a /index.html (SPA).
Añade un workflow de GitHub Actions .github/workflows/deploy.yml que en cada push a main haga npm ci, npm run build y despliegue a Firebase Hosting usando FirebaseExtended/action-hosting-deploy con el secret FIREBASE_SERVICE_ACCOUNT.
```

---

## 4. Despliegue a Firebase Hosting desde GitHub

1. En tu computadora (una sola vez):
   ```bash
   npm i -g firebase-tools
   ```
   ```bash
   firebase login
   ```
   ```bash
   firebase init hosting:github
   ```
   Eso crea la cuenta de servicio y el secret `FIREBASE_SERVICE_ACCOUNT_...` en el repo de GitHub
   (ajusta el nombre del secret en `deploy.yml` si es distinto).
2. Desde entonces: cambias algo en Lovable → commit en GitHub → Action → publicado en `https://<proyecto>.web.app`.
3. Opcional: dominio propio en Firebase Hosting → *Agregar dominio personalizado*.

---

## 5. Migrar las imágenes del index.html actual

El `index.html` lleva las capturas en base64 (por eso pesa 18 MB). Hay que extraerlas a archivos
y subirlas a Storage (o usar el editor del Prompt 5 una por una). Esto lo puedo hacer yo con un
script: extraer todas las imágenes a una carpeta con nombres por tutorial.

---

## Checklist

- [ ] Proyecto Firebase con Auth, Firestore, Storage y reglas pegadas
- [ ] Proyecto Lovable creado (Prompt 1) y conectado a GitHub
- [ ] Prompts 2–8 aplicados
- [ ] Tu usuario con `role: "admin"`
- [ ] Imágenes reales cargadas
- [ ] Deploy automático a Firebase Hosting funcionando
