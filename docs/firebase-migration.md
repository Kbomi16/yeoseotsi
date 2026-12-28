# Supabase에서 Firebase로 이전

## 환경 변수 이름

값은 적지 않는다.

### 웹 (`apps/web`)

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_USE_FIREBASE_EMULATOR` (로컬 선택)

### 관리자 (`apps/admin`)

웹과 같은 `NEXT_PUBLIC_FIREBASE_*`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_USE_FIREBASE_EMULATOR`

### API (`apps/api`, Render)

- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY` (`\n` 줄바꿈 처리)
- `WEB_ORIGINS`
- `PORT` (Render가 넣으면 그대로 사용)
- 로컬 전용: `FIREBASE_AUTH_EMULATOR_HOST`, `FIRESTORE_EMULATOR_HOST`

### 이전 스크립트

- `MIGRATION_SUPABASE_URL`
- `MIGRATION_SUPABASE_SECRET_KEY`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`

## 사용자 이전 한계

- Firebase `importUsers`는 bcrypt 해시를 가져올 수 있다. Supabase `encrypted_password`가 bcrypt이면 기존 비밀번호로 로그인할 수 있다.
- 해시가 없거나 bcrypt가 아니면 비밀번호 재설정이 필요하다.
- 소셜 계정 연결은 제공자 설정이 끝난 뒤에도 다시 연결이 필요할 수 있다.
- 기존 로그인 세션은 이전되지 않는다.

## 스크립트

```bash
pnpm exec tsx scripts/migrate-supabase-to-firestore.ts
pnpm exec tsx scripts/migrate-supabase-to-firestore.ts --apply
```

기본은 dry-run이다. 대상 건수와 uid 예시만 보여 주고 쓰지 않는다.
