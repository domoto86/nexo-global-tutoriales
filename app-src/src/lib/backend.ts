import { firebaseConfig } from '../firebase-config'
import { createDemoBackend } from './demoBackend'
import { createFirebaseBackend } from './firebaseBackend'
export const backend = firebaseConfig ? createFirebaseBackend(firebaseConfig) : createDemoBackend()
