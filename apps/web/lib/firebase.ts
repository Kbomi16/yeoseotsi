import { initializeApp, getApps, type FirebaseApp } from "firebase/app"
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth"
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from "firebase/firestore"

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
  connectEmulatorsIfNeeded(auth)
  return auth
}

export const getFirebaseDb = (): Firestore | null => {
  const app = getFirebaseApp()
  if (!app) return null
  const db = getFirestore(app)
  connectFirestoreEmulatorIfNeeded(db)
  return db
}

const connectEmulatorsIfNeeded = (auth: Auth) => {
  if (emulatorConnected) return
  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR !== "true") return
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true })
  emulatorConnected = true
}

const connectFirestoreEmulatorIfNeeded = (db: Firestore) => {
  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR !== "true") return
  connectFirestoreEmulator(db, "127.0.0.1", 8080)
}
