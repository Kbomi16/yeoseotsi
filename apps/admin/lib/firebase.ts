import { initializeApp, getApps, type FirebaseApp } from "firebase/app"
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth"

const readConfig = () => {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? ""
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? ""
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? ""
  const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? ""
  const messagingSenderId =
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? ""
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? ""

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
  }
}

let emulatorConnected = false

export const getFirebaseApp = (): FirebaseApp | null => {
  const config = readConfig()
  if (!config) return null
  return getApps()[0] ?? initializeApp(config)
}

export const getFirebaseAuth = (): Auth | null => {
  const app = getFirebaseApp()
  if (!app) return null
  const auth = getAuth(app)
  if (
    !emulatorConnected &&
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true"
  ) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true })
    emulatorConnected = true
  }
  return auth
}
