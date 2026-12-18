#!/usr/bin/env bash
# GitHub Actions가 빌드해서 보낸 standalone 묶음(.tgz)을 설치한다. 서버에서는 빌드하지 않는다
# (Always Free AMD 마이크로는 메모리 1GB라 next build가 안 돌아간다).
# 새 릴리스 디렉터리에 풀고, 헬스체크가 통과해야 끝난다. 실패하면 이전 릴리스로 되돌린다.
# 사용: sudo -u apf apf-deploy <묶음.tgz> <커밋 SHA>
set -euo pipefail

APP_DIR=/opt/apf
TARBALL="${1:?사용법: apf-deploy <묶음.tgz> <커밋 SHA>}"
SHA="$(echo "${2:?커밋 SHA가 필요합니다}" | cut -c1-12)"
KEEP=3
REL="$APP_DIR/releases/$SHA"

if [[ -L "$APP_DIR/current" && "$(readlink -f "$APP_DIR/current")" == "$REL" ]]; then
  echo "이미 $SHA 배포됨"; rm -f "$TARBALL"; exit 0
fi

# 디스크가 85% 넘게 차 있으면 멈춘다 (ISR 캐시가 쌓이면 디스크가 찰 수 있음)
USED=$(df --output=pcent "$APP_DIR" | tail -1 | tr -dc '0-9')
if [[ "${USED:-0}" -ge 85 ]]; then
  echo "디스크 사용률 ${USED}%: 정리 후 다시 배포하세요 (du -sh $APP_DIR/releases/*)" >&2
  exit 1
fi

PREV="$(readlink -f "$APP_DIR/current" 2>/dev/null || true)"

rm -rf "$REL" && mkdir -p "$REL"
tar -xzf "$TARBALL" -C "$REL"
rm -f "$TARBALL"
[[ -f "$REL/server.js" ]] || { echo "묶음에 server.js가 없습니다" >&2; rm -rf "$REL"; exit 1; }

switch_to() {
  ln -sfn "$1" "$APP_DIR/current.new"
  mv -Tf "$APP_DIR/current.new" "$APP_DIR/current"
  sudo /usr/bin/systemctl restart amipaidfairly
}

healthy() {
  for _ in $(seq 1 30); do
    curl -fsS -o /dev/null http://127.0.0.1:3000/ && return 0
    sleep 2
  done
  return 1
}

switch_to "$REL"
if ! healthy; then
  echo "새 릴리스($SHA)가 응답하지 않습니다." >&2
  if [[ -n "$PREV" && -d "$PREV" && "$PREV" != "$REL" ]]; then
    echo "이전 릴리스로 되돌립니다: $(basename "$PREV")" >&2
    switch_to "$PREV"
  fi
  echo "journalctl -u amipaidfairly -n 100 으로 원인을 확인하세요." >&2
  exit 1
fi

# 오래된 릴리스 정리 (최근 KEEP개만 남김), 현재가 아닌 릴리스의 ISR 캐시는 지운다
ls -1dt "$APP_DIR"/releases/*/ | tail -n +$((KEEP + 1)) | xargs -r rm -rf
for d in "$APP_DIR"/releases/*/; do
  [[ "$(readlink -f "$d")" == "$(readlink -f "$REL")" ]] && continue
  rm -rf "$d/.next/cache"
done

echo "배포 완료: $SHA"
