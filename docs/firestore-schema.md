# Firestore 컬렉션 구조

Supabase Postgres `public.profiles`를 Firestore `profiles` 컬렉션으로 옮겼다.

## profiles

| 항목 | 값 |
| --- | --- |
| 문서 ID | Firebase Auth uid. 이전 시에는 기존 사용자 UUID를 그대로 쓴다 |
| `birthDate` | `YYYY-MM-DD` 문자열. 성인 확인용이며 API 응답에는 넣지 않는다 |
| `adultConsentAt` | 동의 시각 ISO-8601 문자열 |
| `createdAt` | 생성 시각 ISO-8601 문자열 |

기존 컬럼과의 대응:

- `id` → 문서 ID
- `birth_date` → `birthDate`
- `adult_consent_at` → `adultConsentAt`
- `created_at` → `createdAt`

접근:

- 읽기: 로그인한 사용자가 자기 문서만
- 쓰기: 생년월일과 동의 시각은 NestJS Admin SDK만 기록한다. 클라이언트는 동의 필드를 바꾸지 못한다

메인 브랜치 기준으로 옮긴 테이블은 `profiles`뿐이다. 아직 머지되지 않은 회사 이메일 인증 테이블은 이 작업 범위에 없다.

## Storage

현재 저장소에는 파일 업로드 코드가 없다. `storage.rules`는 기본 거절이고, 이후 `users/{uid}/` 경로만 본인 접근을 열어 두었다.
