# 여섯시 (yeoseotsi)

퇴근 후, 사진보다 이야기로 만나는 직장인 소개팅 웹앱 모노레포입니다. pnpm 워크스페이스와 Turborepo를 쓰고, 웹·관리자는 Next.js, API는 NestJS, DB·인증·파일은 Firebase를 전제로 합니다.

## 요구 사항

- Node.js 20 이상 (`.nvmrc` 참고)
- [pnpm](https://pnpm.io/) 9.x (저장소 `packageManager` 필드와 맞출 것)

## 설치

저장소 루트에서:

```bash
pnpm install
```

환경 변수 이름은 루트 `.env.example`을 복사해 사용합니다. 웹 SDK 설정은 Firebase 콘솔에서 복사하고, API 서비스 계정은 `apps/api/.env.local`에만 두고 커밋하지 않습니다.

```bash
cp .env.example apps/web/.env.local
cp .env.example apps/admin/.env.local
```

## 자주 쓰는 명령 (루트)

| 명령 | 설명 |
| --- | --- |
| `pnpm dev` | 워크스페이스 전체 `dev` (Turbo). web 3010, admin 3011, api 4000 |
| `pnpm dev:web` | 웹만 (`http://localhost:3010`) |
| `pnpm dev:admin` | 관리자만 (`http://localhost:3011`) |
| `pnpm dev:api` | API만 (`http://localhost:4000`, `GET /health`) |
| `pnpm build` | 프로덕션 빌드 |
| `pnpm typecheck` | TypeScript 검사 |
| `pnpm lint` | 패키지별 lint (현재는 타입 검사) |
| `pnpm test` | API Jest 테스트 |
| `pnpm format` | Prettier 포맷 |

특정 앱만 띄울 때는 `pnpm --filter web dev`처럼 필터를 써도 됩니다. 로컬 개발 포트는 3000을 쓰지 않습니다.

## 디렉터리 구조

```
.
├── apps/
│   ├── web/                 # 사용자 웹 (Next.js App Router, Vercel 예정)
│   ├── admin/               # 관리자 (Next.js App Router)
│   └── api/                 # API (NestJS, Render 예정). GET /health
├── packages/
│   ├── shared/              # 공용 타입·상수 (@workspace/shared, workspace:*)
│   ├── ui/                  # @workspace/ui — shadcn 컴포넌트, 글로벌 스타일
│   └── typescript-config/   # 공유 tsconfig 프리셋
├── docs/                    # Firestore 구조, Firebase 이전 안내
├── scripts/                 # Supabase → Firestore 일회성 이전 스크립트
├── firestore.rules
├── storage.rules
├── firebase.json
├── .firebaserc
├── _template/               # 새 Next 앱 복사용 스냅샷 (워크스페이스 밖)
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── .env.example
└── README.md
```

브랜드 primary 색은 `#8A42F0`입니다. 로고(하트가 든 숫자 6, 확정 v4)는 `packages/ui`의 `Logo` 컴포넌트와 `apps/web`, `apps/admin`의 `public/logo.svg`(마크), `public/wordmark.svg`에 있습니다. 파비콘은 각 앱 `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico`입니다.

---

# Next.js + shadcn/ui 모노레포 템플릿 안내

공용 UI는 `packages/ui`에 두고 앱에서 `@workspace/ui`로 가져다 씁니다. 스타일 토큰은 `packages/ui/src/styles/globals.css`의 CSS 변수와 Tailwind v4 `@theme`를 사용합니다.

## pnpm으로 패키지 설치하기

### 워크스페이스 루트(전역)에 넣기

모든 패키지가 같이 쓰는 라이브러리를 루트 `package.json`에 두고 싶을 때 `-w`(또는 `--workspace-root`)를 씁니다.

```bash
pnpm add zustand -w
pnpm add -D some-dev-tool -w
```

- 루트에 올린 의존성은 **각 앱/패키지의 `package.json`에 자동으로 복사되지는 않습니다.** 필요한 워크스페이스에서 직접 `pnpm add` 하거나, 루트에만 두고 코드에서 import 할 때는 해당 패키지가 Node 해석 경로에 오도록 구성해야 합니다.
- 보통은 **실제로 import 하는 패키지**(`apps/web`, `packages/ui` 등)에 의존성을 두는 편이 명확합니다. 루트는 주로 `turbo`, `typescript`, `prettier` 같은 **도구**용입니다.

### 특정 워크스페이스에만 넣기

```bash
pnpm add axios --filter web
pnpm add zustand --filter @workspace/ui
```

### 개발 의존성

```bash
pnpm add -D @types/node --filter web
```

## shadcn/ui 컴포넌트 추가

공용 컴포넌트는 `packages/ui`의 `components.json`을 쓰도록, 루트에서 `-c`로 경로만 지정하면 됩니다 (`cd` 불필요).

```bash
pnpm dlx shadcn@latest add button -c packages/ui
```

다른 컴포넌트도 동일하게 이름만 바꿉니다.

```bash
pnpm dlx shadcn@latest add dialog -c packages/ui
```

생성된 파일은 `packages/ui/src/components` 쪽에 맞춰지며, 앱에서는 `@workspace/ui/components/...` 로 import 합니다.

`TooltipProvider`처럼 루트 레이아웃에서 한 번 감싸야 하는 것은 `apps/web/app/layout.tsx` 등 앱 쪽에서 감싸면 됩니다.

## 컴포넌트 사용 예시

```tsx
import { Button } from "@workspace/ui/components/button"
```

## 새 Next 앱 추가 (`_template`)

`apps/web`을 기준으로 잡아 둔 복사용 스냅샷이 `_template/web`에 있습니다.

```
# 저장소 루트에서, 예: 새 앱 이름 admin

cp -R _template/web apps/admin
```

1. `_template/web` 폴더 전체를 `apps/<새앱이름>` 으로 복사합니다. (예: `apps/admin`)
2. `apps/<새앱이름>/package.json`의 `"name"`을 고유한 패키지 이름으로 바꿉니다.
3. 루트에서 `pnpm install`을 다시 실행합니다.
4. `pnpm dev`는 Turbo가 워크스페이스의 `dev` 스크립트를 돌리므로, 새 앱에 `dev`가 있으면 함께 실행 대상이 됩니다. 앱만 띄우려면 `pnpm --filter <패키지이름> dev`를 사용합니다.

템플릿 스냅샷을 `apps/web`과 다시 맞출 때:

```bash
rsync -a --delete --exclude='node_modules' --exclude='.next' --exclude='.turbo' \
  apps/web/ _template/web/
```

- `apps/*`: 제품 단위로 실행·배포하는 단위. Next 설정, 환경 변수, 앱 전용 provider가 여기에 들어가기 좋습니다.
- `packages/ui`: 여러 앱에서 재사용하는 UI·스타일. shadcn 추가는 `-c packages/ui`로 이 패키지를 대상으로 합니다.
- `packages/shared`: 웹·관리자·API가 나눠 쓰는 타입과 브랜드 상수.
- `packages/typescript-config`: `@workspace/typescript-config`로 extends 하는 공통 TS 설정.
- `_template/web`: 새 앱을 `apps/` 아래에 복사해서 시작할 때 쓰는 스냅샷. `pnpm-workspace.yaml`에 없어 `pnpm install` 대상이 아닙니다(복사 후 `apps/xxx`로 옮긴 뒤 install).
