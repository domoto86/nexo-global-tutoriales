// Pega aquí el bloque firebaseConfig de la consola de Firebase.
// Mientras sea null, la app funciona en "modo demostración" (los datos se guardan solo en este celular).
// Esta configuración NO es secreta: la seguridad la dan las reglas de Firestore (firestore.rules).
export const firebaseConfig: null | Record<string, string> = null
