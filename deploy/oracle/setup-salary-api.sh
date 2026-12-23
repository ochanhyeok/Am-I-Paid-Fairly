#!/usr/bin/env bash
# 익명 연봉 제보 API(salary-api)를 같은 VM에 올리기 위한 1회 설정. setup.sh를 먼저 돌린 VM에서 실행한다.
# 웹 배포는 /opt/apf/repo를 갱신하지 않으므로, 이 파일이 없으면 먼저 git pull 한다 (아래 명령 그대로).
#   sudo -u apf git -C /opt/apf/repo pull --ff-only && sudo bash /opt/apf/repo/deploy/oracle/setup-salary-api.sh
#
# 하는 일
#   - Java 21(JRE) 설치, /opt/salary-api 디렉터리와 env 파일(600) 만들기
#   - INTERNAL_TOKEN을 VM 안에서 무작위로 만들어 두 env 파일에 넣기 (채팅·깃에 남지 않는다)
#   - Next.js가 http://127.0.0.1:8080 으로 API를 부르도록 /opt/apf/env에 SALARY_API_URL 추가
#   - systemd 유닛 설치, apf가 salary-api를 재시작할 수 있게 sudoers 갱신
# DB 접속 정보(DATABASE_URL 등)는 이 스크립트가 다루지 않는다. 오너가 /opt/salary-api/env에 직접 쓴다.
set -euo pipefail

DIR=/opt/salary-api
APF_ENV=/opt/apf/env
REPO=/opt/apf/repo

[[ $EUID -eq 0 ]] || { echo "sudo로 실행하세요" >&2; exit 1; }
id apf >/dev/null 2>&1 || { echo "setup.sh를 먼저 실행하세요 (apf 사용자 없음)" >&2; exit 1; }

sudo -u apf git -C "$REPO" pull --ff-only -q || true

if ! command -v java >/dev/null 2>&1; then
  apt-get update
  apt-get install -y openjdk-21-jre-headless
fi

mkdir -p "$DIR/releases" "$DIR/incoming"
touch "$DIR/env"
chmod 600 "$DIR/env"
chown -R apf:apf "$DIR"

set_kv() { # 파일 키 값: 키가 없을 때만 추가
  grep -q "^$2=" "$1" 2>/dev/null || printf '%s=%s\n' "$2" "$3" >> "$1"
}

if grep -q '^INTERNAL_TOKEN=.' "$DIR/env"; then
  TOKEN="$(grep '^INTERNAL_TOKEN=' "$DIR/env" | head -1 | cut -d= -f2-)"
else
  TOKEN="$(openssl rand -hex 32)"
  set_kv "$DIR/env" INTERNAL_TOKEN "$TOKEN"
fi
set_kv "$DIR/env" MANUAL_REVIEW_ALL true
set_kv "$APF_ENV" SALARY_API_URL http://127.0.0.1:8080
set_kv "$APF_ENV" SALARY_API_TOKEN "$TOKEN"
chmod 600 "$APF_ENV"
chown apf:apf "$APF_ENV"

install -m 644 "$REPO/deploy/oracle/salary-api.service" /etc/systemd/system/salary-api.service
install -m 755 "$REPO/deploy/oracle/salary-api-deploy.sh" /usr/local/bin/salary-api-deploy

cat > /etc/sudoers.d/apf-deploy <<'SUDO'
apf ALL=(root) NOPASSWD: /usr/bin/systemctl restart amipaidfairly, /usr/bin/systemctl reload caddy, /usr/bin/systemctl restart salary-api
SUDO
chmod 440 /etc/sudoers.d/apf-deploy
visudo -cf /etc/sudoers.d/apf-deploy

systemctl daemon-reload
systemctl enable salary-api
systemctl restart amipaidfairly

echo
echo "설정 완료. 남은 일:"
echo "  1) sudo nano $DIR/env 에 Neon 접속 정보 3줄 추가"
echo "       DATABASE_URL=jdbc:postgresql://<호스트>/neondb?sslmode=require"
echo "       DATABASE_USERNAME=..."
echo "       DATABASE_PASSWORD=..."
echo "  2) GitHub Actions에서 'Deploy salary-api' 실행 (jar 설치 + 기동)"
echo "  3) curl -s http://127.0.0.1:8080/actuator/health 가 UP이면"
echo "     저장소 Variables에 NEXT_PUBLIC_SALARY_SUBMISSIONS=on 추가 후 'Deploy to Oracle VM' 재실행"
