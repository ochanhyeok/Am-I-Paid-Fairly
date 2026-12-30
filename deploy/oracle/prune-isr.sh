#!/usr/bin/env bash
# 방문 시 생성돼 디스크에 저장된 페이지(ISR)를 지운다. 빌드에 들어 있던 파일은 건드리지 않는다.
# 서버에 설치하지 않고 GitHub Actions가 ssh로 흘려보내 실행한다: ssh apf@host bash -s < prune-isr.sh
#
# 한 버전이 만들 수 있는 페이지는 약 1만 5천 개(개당 330KB, 합계 약 5GB)다. 지금 버전의 저장분은 CPU를 아껴 주므로 두고,
# 이전 버전의 것은 전부 지운다. 디스크가 PRUNE_CURRENT_AT%를 넘으면 지금 버전의 것도 지운다(다시 열면 새로 만들어진다).
set -euo pipefail
APP_DIR="${APP_DIR:-/opt/apf}"
LIMIT="${PRUNE_CURRENT_AT:-75}"
CURRENT="$(readlink -f "$APP_DIR/current")"
[[ -f "$CURRENT/server.js" ]] || { echo "현재 버전을 찾지 못해 아무것도 지우지 않습니다" >&2; exit 1; }

used() { df --output=pcent "$APP_DIR" | tail -1 | tr -dc '0-9'; }

prune() {
  local rel="$1" dir ref="$1/.next/static"
  # Next.js 16: 생성 페이지가 빌드 파일과 따로 route-cache에 쌓인다 (빌드 묶음에는 이 폴더가 없다)
  rm -rf "$rel/.next/server/route-cache" "$rel/.next/cache"
  # Next.js 14 릴리스: 빌드 파일과 같은 폴더에 섞여 있다.
  # .next/static은 빌드가 끝난 뒤 묶을 때 복사되므로, 이보다 새 파일은 서버가 만든 것이다
  [[ -d "$ref" ]] || return 0
  for dir in salary compare compare-cities relocate cities rankings; do
    [[ -d "$rel/.next/server/app/$dir" ]] || continue
    find "$rel/.next/server/app/$dir" -type f -newer "$ref" -delete
  done
}

echo "정리 전 디스크 $(used)%"
for d in "$APP_DIR"/releases/*/; do
  d="$(readlink -f "$d")"
  [[ "$d" == "$CURRENT" ]] || prune "$d"
done
if (( $(used) >= LIMIT )); then
  echo "디스크 ${LIMIT}% 이상: 현재 버전의 생성 페이지도 지웁니다"
  prune "$CURRENT"
fi
du -sh "$APP_DIR"/releases/*/ | sed "s#$APP_DIR/releases/##"
U="$(used)"; echo "정리 후 디스크 ${U}%"
(( U < 85 )) || { echo "생성 페이지를 지워도 디스크가 ${U}%입니다. 다른 원인을 확인하세요" >&2; exit 1; }
