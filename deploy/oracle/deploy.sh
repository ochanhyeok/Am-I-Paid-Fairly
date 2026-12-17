#!/usr/bin/env bash
# 무중단에 가까운 배포: 새 릴리스 디렉터리에서 빌드가 끝난 뒤에만 current 링크를 바꾸고 재시작한다.
# 빌드가 실패하면 기존 사이트는 그대로 돈다.
# 사용: sudo -u apf apf-deploy [git-ref]   (기본: origin/main)
set -euo pipefail

APP_DIR=/opt/apf
REPO_URL="https://github.com/ochanhyeok/Am-I-Paid-Fairly.git"
REF="${1:-main}"
KEEP=3

cd "$APP_DIR"
SHA=$(git ls-remote "$REPO_URL" "refs/heads/$REF" | cut -c1-12)
[[ -n "$SHA" ]] || SHA=$(echo "$REF" | cut -c1-12)
REL="$APP_DIR/releases/$SHA"

if [[ -d "$REL/.next" && -L "$APP_DIR/current" && "$(readlink -f "$APP_DIR/current")" == "$REL" ]]; then
  echo "이미 $SHA 배포됨"; exit 0
fi

# 디스크가 85% 넘게 차 있으면 빌드 전에 멈춘다 (ISR 캐시가 쌓이면 디스크가 찰 수 있음)
USED=$(df --output=pcent "$APP_DIR" | tail -1 | tr -dc '0-9')
if [[ "${USED:-0}" -ge 85 ]]; then
  echo "디스크 사용률 ${USED}%: 정리 후 다시 배포하세요 (du -sh $APP_DIR/releases/*)" >&2
  exit 1
fi

rm -rf "$REL"
git clone --depth 1 --branch "$REF" "$REPO_URL" "$REL" 2>/dev/null || {
  git clone "$REPO_URL" "$REL" && git -C "$REL" checkout "$REF"
}
cd "$REL"

# 환경 변수(공개값 NEXT_PUBLIC_* 포함)를 빌드에도 넣는다
set -a; [[ -f "$APP_DIR/env" ]] && . "$APP_DIR/env"; set +a

npm ci --no-audit --no-fund
NODE_OPTIONS="--max-old-space-size=4096" NEXT_TELEMETRY_DISABLED=1 npm run build

ln -sfn "$REL" "$APP_DIR/current.new"
mv -Tf "$APP_DIR/current.new" "$APP_DIR/current"
sudo /usr/bin/systemctl restart amipaidfairly

# 오래된 릴리스 정리 (최근 KEEP개만 남김)
ls -1dt "$APP_DIR"/releases/*/ | tail -n +$((KEEP + 1)) | xargs -r rm -rf
# 현재 릴리스가 아닌 것의 ISR 캐시는 지운다 (롤백용 빌드만 남기고 디스크 절약)
for d in "$APP_DIR"/releases/*/; do
  [[ "$(readlink -f "$d")" == "$(readlink -f "$REL")" ]] && continue
  rm -rf "$d/.next/cache"
done

# 헬스체크
for i in $(seq 1 30); do
  if curl -fsS -o /dev/null http://127.0.0.1:3000/; then echo "배포 완료: $SHA"; exit 0; fi
  sleep 2
done
echo "경고: 재시작 후 응답 없음. journalctl -u amipaidfairly 확인" >&2
exit 1
