import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const useEmulator = import.meta.env.VITE_USE_AUTH_EMULATOR === 'true'
const hasFirebaseConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.authDomain && firebaseConfig.appId)

export const firebaseConfigured = hasFirebaseConfig

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)

if (useEmulator) {
  const emulatorUrl = import.meta.env.VITE_FIREBASE_AUTH_EMULATOR_URL
  if (!emulatorUrl) throw new Error('Set VITE_FIREBASE_AUTH_EMULATOR_URL when Firebase Auth emulator mode is enabled.')
  connectAuthEmulator(auth, emulatorUrl, { disableWarnings: true })
}
