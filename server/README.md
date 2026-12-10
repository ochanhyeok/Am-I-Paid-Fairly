# salary-api — 익명 연봉 제보 API

Am I Paid Fairly 사이트의 익명 연봉 제보·집계 API입니다. Spring Boot 3.5 / Java 21 / PostgreSQL(Neon) / Flyway.

설계 문서: 익명 연봉 제보 기능 설계안 (Claude Docs)

## 구조

```
브라우저 ──▶ Next.js (Vercel) ──X-Internal-Token──▶ Caddy(443) ──▶ salary-api(127.0.0.1:8080) ──▶ Neon Postgres
            BotID 검사                               Oracle Cloud VM
```

- 브라우저는 이 API를 직접 부르지 않습니다. Next.js 서버가 BotID 검사 후 공유 비밀 헤더를 붙여 전달합니다.
- 방문자 IP는 Next.js가 `X-Client-IP` 헤더로 넘기고, API는 당일 중복 방지 해시에만 씁니다(원본 IP 저장 안 함).

| 엔드포인트 | 설명 |
| --- | --- |
| `POST /submissions` | 제보 저장. 202 + `{"status":"APPROVED"\|"PENDING"}`, 당일 중복이면 409 |
| `GET /stats?occupation=&country=&experience=` | 승인 제보 5건 이상인 칸만 중앙값·25/75 백분위·표본 수. 미만이면 `available:false` |
| `GET /actuator/health` | 헬스체크 (토큰 불필요) |

## 로컬 실행

```bash
docker run -d --name salary-pg -e POSTGRES_DB=salary -e POSTGRES_USER=salary -e POSTGRES_PASSWORD=salary -p 5432:5432 postgres:16-alpine
INTERNAL_TOKEN=dev-token ./gradlew bootRun
```

테스트는 Testcontainers로 Postgres를 띄우므로 Docker가 필요합니다: `./gradlew test`

기준 데이터(직업·국가·모델 추정 연봉)는 빌드 시 `../src/data/*.json`을 복사해 씁니다. 사이트와 같은 원천입니다.

## 환경 변수

| 이름 | 예시 | 설명 |
| --- | --- | --- |
| `DATABASE_URL` | `jdbc:postgresql://<neon-host>/neondb?sslmode=require` | Neon 연결 문자열(JDBC 형식) |
| `DATABASE_USERNAME` / `DATABASE_PASSWORD` | | Neon 계정 |
| `INTERNAL_TOKEN` | 32바이트 이상 무작위 문자열 | Vercel에도 같은 값. 비어 있으면 모든 요청 거부 |
| `MANUAL_REVIEW_ALL` | `true` | 초기 300건까지 전부 수동 검수 |
| `PORT` / `BIND_ADDRESS` | `8080` / `127.0.0.1` | Caddy 뒤에서만 접근 |

## Oracle Cloud VM 배포 (Ubuntu, Arm)

1. **VM 생성**: VM.Standard.A1.Flex, 1 OCPU · 6 GB면 충분합니다(2026년 6월부터 Always Free Arm 한도는 합계 2 OCPU · 12 GB). 한국 리전에 재고가 없으면 다른 리전을 씁니다.
2. **포트 열기**: VCN Security List에 TCP 80, 443 인바운드를 추가하고, Ubuntu 이미지의 iptables 규칙에도 80·443을 허용합니다(Oracle 이미지는 기본으로 막혀 있음).
3. **Java 21 설치**: `sudo apt install -y openjdk-21-jre-headless`
4. **배포**: 로컬에서 `./gradlew bootJar` 후 `build/libs/salary-api-0.1.0.jar`를 VM의 `/opt/salary-api/`로 복사합니다.
5. **systemd 등록** (`/etc/systemd/system/salary-api.service`):
   ```ini
   [Unit]
   Description=salary-api
   After=network-online.target

   [Service]
   User=salary
   EnvironmentFile=/opt/salary-api/env
   ExecStart=/usr/bin/java -Xmx512m -jar /opt/salary-api/salary-api-0.1.0.jar
   Restart=always

   [Install]
   WantedBy=multi-user.target
   ```
   `/opt/salary-api/env`에 위 환경 변수를 적고 권한을 600으로 둡니다.
6. **HTTPS (Caddy)**: Vercel DNS에 `api` A 레코드를 VM 공인 IP로 추가한 뒤 `/etc/caddy/Caddyfile`:
   ```
   api.amipaidfairly.com {
       reverse_proxy 127.0.0.1:8080
   }
   ```
   Caddy가 인증서를 자동으로 발급·갱신합니다.
7. **확인**: `curl https://api.amipaidfairly.com/actuator/health`

> 도메인 DNS가 Vercel에 있어서 Cloudflare Tunnel(이름 있는 터널)은 쓰지 않습니다. 터널은 호스트 이름의 영역이 Cloudflare에 있어야 합니다. 집 PC로 옮길 때만 터널을 다시 검토합니다.

## 검수

초기에는 관리자 화면 없이 Neon 콘솔에서 처리합니다.

```sql
SELECT id, occupation_slug, country_code, experience_band, company_type, base_salary, currency, submitted_month
FROM salary_submission WHERE status = 'PENDING' ORDER BY id;

UPDATE salary_submission SET status = 'APPROVED' WHERE id IN (...);
UPDATE salary_submission SET status = 'REJECTED' WHERE id IN (...);
```
