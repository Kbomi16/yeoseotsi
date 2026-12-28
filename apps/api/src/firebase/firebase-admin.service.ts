import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { cert, getApps, initializeApp, type App } from "firebase-admin/app"
import { getAuth, type Auth } from "firebase-admin/auth"
import { getFirestore, type Firestore } from "firebase-admin/firestore"
import { normalizePrivateKey } from "./normalize-private-key"

const usingEmulator = () =>
  Boolean(
    process.env.FIREBASE_AUTH_EMULATOR_HOST?.trim() ||
      process.env.FIRESTORE_EMULATOR_HOST?.trim(),
  )

@Injectable()
export class FirebaseAdminService {
  readonly app: App
  readonly auth: Auth
  readonly firestore: Firestore

  constructor(config: ConfigService) {
    const projectId = config.get<string>("FIREBASE_PROJECT_ID")?.trim()
    if (!projectId) {
      throw new Error("FIREBASE_PROJECT_ID가 없습니다.")
    }

    this.app = getApps()[0] ?? initializeApp(this.createOptions(config, projectId))
    this.auth = getAuth(this.app)
    this.firestore = getFirestore(this.app)
  }

  private createOptions(config: ConfigService, projectId: string) {
    if (usingEmulator()) {
      return { projectId }
    }

    const clientEmail = config.get<string>("FIREBASE_CLIENT_EMAIL")?.trim()
    const privateKey = config.get<string>("FIREBASE_PRIVATE_KEY")
    if (!clientEmail || !privateKey?.trim()) {
      throw new Error(
        "FIREBASE_CLIENT_EMAIL 또는 FIREBASE_PRIVATE_KEY가 없습니다.",
      )
    }

    return {
      credential: cert({
        projectId,
        clientEmail,
        privateKey: normalizePrivateKey(privateKey),
      }),
      projectId,
    }
  }
}
