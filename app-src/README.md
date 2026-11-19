# Nexo Global · Mi camino (app de onboarding)

App instalable (PWA) para que las personas invitadas por un líder abran su cuenta paso a paso.

- **Publicada en:** https://domoto86.github.io/nexo-global-tutoriales/app/
- **Código:** esta carpeta (`app-src/`). Al compilar, el resultado va a `../app/`, que es lo que publica GitHub Pages.
- **Tutoriales:** usa los 12 tutoriales de `../index.html`, que ahora se abren directo con `index.html?t=01` … `?t=12`.

## Qué hace
- `#/r/<código>` — enlace de invitación del líder ("Te invitó …").
- **Mi camino** — 5 pasos (cuenta Nexo → CopyX → KYC → depósito → Luigi/Mario), cada uno con su tutorial y "¡Listo!".
  El paso 1 abre el **Referral Link de Nexo del líder**, así Nexo también lo asocia a él.
- **Me atasqué** — abre WhatsApp con el líder con el mensaje ya escrito y lo registra en su panel.
- **Mis referidos** (líderes) — avance de cada referido, pedidos de ayuda, quién lleva días sin avanzar.
- **Admin** — el dueño convierte usuarios en líderes.

## Conectar Firebase
1. Pegar el `firebaseConfig` en `src/firebase-config.ts`.
2. Pegar `firestore.rules` en la consola de Firebase (Firestore → Reglas).
3. En Firebase → Authentication → Configuración → Dominios autorizados, agregar `domoto86.github.io`.
4. `npm install && npm run build` y subir `../app/`.

Sin `firebaseConfig` la app funciona en **modo demostración** (datos solo en el navegador).
