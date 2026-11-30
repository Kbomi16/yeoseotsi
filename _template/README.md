# 앱 템플릿

`web` 폴더는 `apps/web`과 동일한 기본 Next 앱 스냅샷입니다(빌드 산출물·`node_modules` 제외).

## 새 앱 만들 때

1. 복사: `_template/web` → `apps/<새앱이름>` (예: `apps/admin`)
2. `apps/<새앱이름>/package.json`의 `"name"`을 패키지 이름에 맞게 수정합니다.
3. 루트에서 `pnpm install`을 실행합니다.
4. 루트 `package.json`의 스크립트가 `turbo`로 모든 워크스페이스를 돌리므로, 별도 수정 없이 `pnpm dev`에 새 앱이 포함됩니다(해당 앱에 `dev` 스크립트가 있는 경우).

스냅샷을 갱신하려면 `apps/web`을 기준으로 `_template/web`을 다시 복사하면 됩니다.

```bash
rsync -a --delete --exclude='node_modules' --exclude='.next' --exclude='.turbo' \
  apps/web/ _template/web/
```
