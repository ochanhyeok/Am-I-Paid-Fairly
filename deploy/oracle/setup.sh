#!/usr/bin/env bash
# Oracle Cloud VM(Ubuntu 22.04/24.04, Arm) 최초 1회 설정 스크립트.
# 사용: sudo bash setup.sh
# 하는 일: Node 20, git, Caddy 설치 / apf 사용자 생성 / 80·443 방화벽 열기 / systemd·Caddy 설정 복사.
# 비밀값은 다루지 않는다. 환경 변수는 /opt/apf/env 에 오너가 직접 쓴다.
set -euo pipefail

if [[ $EUID -ne 0 ]]; then echo "sudo로 실행하세요"; exit 1; fi

REPO_URL="https://github.com/ochanhyeok/Am-I-Paid-Fairly.git"
APP_DIR=/opt/apf

apt-get update
apt-get install -y ca-certificates curl gnupg git debian-keyring debian-archive-keyring apt-transport-https iptables-persistent

# Node.js 20 (NodeSource)
if ! command -v node >/dev/null || [[ "$(node -v)" != v20* ]]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi

# Caddy (공식 저장소)
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update
  apt-get install -y caddy
fi

# 서비스 계정과 디렉터리
id apf >/dev/null 2>&1 || useradd --system --create-home --home-dir /home/apf --shell /bin/bash apf
mkdir -p "$APP_DIR/releases"
touch "$APP_DIR/env"
chmod 600 "$APP_DIR/env"
chown -R apf:apf "$APP_DIR"

# Oracle Ubuntu 이미지는 iptables가 80/443을 막아 둔다 (VCN Security List도 따로 열어야 함)
iptables -C INPUT -p tcp --dport 80 -j ACCEPT 2>/dev/null || iptables -I INPUT 5 -p tcp --dport 80 -j ACCEPT
iptables -C INPUT -p tcp --dport 443 -j ACCEPT 2>/dev/null || iptables -I INPUT 5 -p tcp --dport 443 -j ACCEPT
netfilter-persistent save

# 첫 배포용 저장소 받기 (스크립트·설정 파일을 쓰기 위해)
if [[ ! -d "$APP_DIR/repo/.git" ]]; then
  sudo -u apf git clone --depth 1 "$REPO_URL" "$APP_DIR/repo"
fi

install -m 644 "$APP_DIR/repo/deploy/oracle/amipaidfairly.service" /etc/systemd/system/amipaidfairly.service
install -m 644 "$APP_DIR/repo/deploy/oracle/Caddyfile" /etc/caddy/Caddyfile
install -m 755 "$APP_DIR/repo/deploy/oracle/deploy.sh" /usr/local/bin/apf-deploy

# apf 사용자가 서비스 재시작만 할 수 있게 허용 (GitHub Actions 배포용)
cat > /etc/sudoers.d/apf-deploy <<'EOF'
apf ALL=(root) NOPASSWD: /usr/bin/systemctl restart amipaidfairly, /usr/bin/systemctl reload caddy
EOF
chmod 440 /etc/sudoers.d/apf-deploy

systemctl daemon-reload
systemctl enable amipaidfairly
systemctl reload caddy || systemctl restart caddy

echo "설정 완료. 다음: sudo -u apf apf-deploy  (첫 빌드, 10~20분)"
