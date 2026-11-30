# Next.js + shadcn/ui 모노레포 템플릿

Turborepo와 pnpm 워크스페이스를 쓰는 Next.js 모노레포입니다. 공용 UI는 `packages/ui`에 두고 앱에서 `@workspace/ui`로 가져다 씁니다.

## 요구 사항

- Node.js 20 이상
- [pnpm](https://pnpm.io/) 9.x (저장소 `packageManager` 필드와 맞출 것)

## 설치

저장소 루트에서:

```bash
pnpm install
```

## 자주 쓰는 명령 (루트)


| 명령               | 설명                          |
| ---------------- | --------------------------- |
| `pnpm dev`       | 워크스페이스 전체 `dev` 태스크 (Turbo) |
| `pnpm build`     | 프로덕션 빌드                     |
| `pnpm typecheck` | TypeScript 검사               |
| `pnpm format`    | Prettier 포맷                 |


특정 앱만 개발 서버를 띄우려면:

```bash
pnpm --filter web dev
```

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

## 디렉터리 구조

저장소 루트 기준으로 대략 다음과 같이 나뉩니다.

```
.
├── apps/                    # 배포 가능한 애플리케이션 (워크스페이스 멤버)
│   └── web/                 # 예: 기본 Next.js 앱 (app router, layout 등)
│       ├── app/             # 라우트·페이지·레이아웃
│       ├── components/      # 이 앱에서만 쓰는 컴포넌트 (providers 등)
│       └── package.json     # 앱 이름은 여기 "name" (turbo --filter 에 사용)
├── packages/                # 앱들이 나눠 쓰는 라이브러리 (워크스페이스 멤버)
│   ├── ui/                  # @workspace/ui — shadcn 컴포넌트, 스타일, 공용 UI
│   │   ├── src/
│   │   │   ├── components/  # 버튼·사이드바·모달 등
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   ├── stores/      # 예: 모달 등 전역 UI 상태 (선택)
│   │   │   └── styles/      # globals.css 등
│   │   └── components.json  # shadcn CLI 설정 (-c packages/ui 가 이 파일을 찾음)
│   └── typescript-config/   # 공유 tsconfig 프리셋
├── _template/               # 워크스페이스 밖 — 복사용 앱 뼈대 (pnpm 워크스페이스 미포함)
│   └── web/
├── package.json             # 루트: turbo, prettier, 공용 도구/선택적 공용 deps
├── pnpm-workspace.yaml      # apps/* , packages/* 만 워크스페이스로 인식
├── turbo.json               # build / dev / typecheck 등 파이프라인
└── README.md
```

- `apps/*`: 제품 단위로 실행·배포하는 단위. Next 설정, 환경 변수, 앱 전용 provider가 여기에 둘어가기 좋습니다.
- `packages/ui`: 여러 앱에서 재사용하는 UI·스타일. shadcn 추가는 `-c packages/ui`로 이 패키지를 대상으로 합니다.
- `packages/typescript-config`: `@workspace/typescript-config`로 extends 하는 공통 TS 설정.
- `_template/web`: 새 앱을 `apps/` 아래에 복사해서 시작할 때 쓰는 스냅샷. `pnpm-workspace.yaml`에 없어 `pnpm install` 대상이 아닙니다(복사 후 `apps/xxx`로 옮긴 뒤 install).

