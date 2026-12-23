#!/usr/bin/env bash
# GitHub Actions가 빌드해서 보낸 salary-api jar를 설치한다.
# DB 접속 정보(/opt/salary-api/env의 DATABASE_URL)가 아직 없으면 jar만 놓고 기동은 건너뛴다.
# 헬스체크가 실패하면 이전 jar로 되돌린다.
# 사용: salary-api-deploy <jar> <커밋 SHA>
set -euo pipefail

DIR=/opt/salary-api
JAR="${1:?사용법: salary-api-deploy <jar> <커밋 SHA>}"
SHA="$(echo "${2:?커밋 SHA가 필요합니다}" | cut -c1-12)"
KEEP=3
REL="$DIR/releases/$SHA.jar"

mkdir -p "$DIR/releases"
PREV="$(readlink -f "$DIR/current.jar" 2>/dev/null || true)"
mv -f "$JAR" "$REL"

ln -sfn "$REL" "$DIR/current.jar.new"
mv -Tf "$DIR/current.jar.new" "$DIR/current.jar"

if ! grep -q '^DATABASE_URL=.' "$DIR/env" 2>/dev/null; then
  echo "DATABASE_URL이 아직 없습니다: jar만 설치하고 기동은 건너뜁니다 ($SHA)"
  exit 0
fi

healthy() {
  # 마이크로에서 Spring Boot 기동에 30~60초 걸린다
  for _ in $(seq 1 60); do
    curl -fsS -o /dev/null http://127.0.0.1:8080/actuator/health && return 0
    sleep 3
  done
  return 1
}

sudo /usr/bin/systemctl restart salary-api
if ! healthy; then
  echo "새 salary-api($SHA)가 응답하지 않습니다." >&2
  if [[ -n "$PREV" && -f "$PREV" && "$PREV" != "$REL" ]]; then
    echo "이전 jar로 되돌립니다: $(basename "$PREV")" >&2
    ln -sfn "$PREV" "$DIR/current.jar.new"
    mv -Tf "$DIR/current.jar.new" "$DIR/current.jar"
    sudo /usr/bin/systemctl restart salary-api
  fi
  echo "journalctl -u salary-api -n 100 으로 원인을 확인하세요." >&2
  exit 1
fi

ls -1t "$DIR"/releases/*.jar | tail -n +$((KEEP + 1)) | xargs -r rm -f
echo "salary-api 배포 완료: $SHA"
