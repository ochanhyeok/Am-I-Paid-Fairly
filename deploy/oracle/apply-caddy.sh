#!/usr/bin/env bash
# 저장소의 Caddyfile을 서버에 적용한다. VM에서 실행:
#   sudo -u apf git -C /opt/apf/repo pull --ff-only && sudo bash /opt/apf/repo/deploy/oracle/apply-caddy.sh
# 설정이 틀리면 바꾸지 않는다. 2026-12-28 이전 접속 기록에는 연봉이 든 주소가 있어 한 번 비운다.
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)/Caddyfile"
LOG_DIR=/var/log/caddy

caddy validate --config "$SRC" --adapter caddyfile >/dev/null
chown -R caddy:caddy "$LOG_DIR"
cp /etc/caddy/Caddyfile "/etc/caddy/Caddyfile.bak"
install -m 644 "$SRC" /etc/caddy/Caddyfile
if ! systemctl reload caddy; then
  cp /etc/caddy/Caddyfile.bak /etc/caddy/Caddyfile
  systemctl reload caddy || systemctl restart caddy
  echo "적용 실패: 이전 설정으로 되돌렸습니다" >&2
  exit 1
fi

MARK="$LOG_DIR/.privacy-cleaned"
if [ ! -e "$MARK" ]; then
  rm -f "$LOG_DIR"/apf-access-*.log "$LOG_DIR"/apf-access-*.log.gz
  : > "$LOG_DIR/apf-access.log"
  touch "$MARK"
  echo "이전 접속 기록을 비웠습니다"
fi

curl -fsS -o /dev/null "https://amipaidfairly.com/privacy?salary=12345"
sleep 1
if grep -q 'salary=12345' "$LOG_DIR/apf-access.log"; then
  echo "경고: 접속 기록에 연봉이 남습니다" >&2
  exit 1
fi
echo "완료: 접속 기록에 연봉이 남지 않고 IP는 앞부분만 저장됩니다"
