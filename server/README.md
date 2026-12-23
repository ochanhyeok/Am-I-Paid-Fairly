# salary-api — 익명 연봉 제보 API

Am I Paid Fairly 사이트의 익명 연봉 제보·집계 API입니다. Spring Boot 3.5 / Java 21 / PostgreSQL(Neon) / Flyway.

설계 문서: 익명 연봉 제보 기능 설계안 (Claude Docs)

## 구조

```
브라우저 ──▶ Caddy(443) ──▶ Next.js(127.0.0.1:3000) ──X-Internal-Token──▶ salary-api(127.0.0.1:8080) ──▶ Neon Postgres
                       └──────────── Oracle Cloud VM 한 대 (AMD 마이크로, RAM 1GB + 스왑 2GB) ────────────┘
```

- 브라우저는 이 API를 직접 부르지 않습니다. Next.js 서버(`/api/submissions`, `/api/stats`)가 공유 비밀 헤더를 붙여 localhost로 전달합니다. API 포트는 외부에 열지 않습니다.
- 봇 방지: Vercel BotID는 Vercel 밖에서 동작하지 않아 뺐습니다. 대신 Next.js에서 숨김 필드(honeypot)와 IP당 시간당 5건 제한을 걸고, API의 당일 중복 해시와 초기 전량 수동 검수가 뒤를 받칩니다.
- 방문자 IP는 Caddy가 넣는 `X-Forwarded-For`에서 꺼내 `X-Client-IP`로 넘기고, API는 당일 중복 방지 해시에만 씁니다(원본 IP 저장 안 함).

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
| `INTERNAL_TOKEN` | 32바이트 이상 무작위 문자열 | Next.js의 `SALARY_API_TOKEN`과 같은 값. `setup-salary-api.sh`가 만들어 넣음. 비어 있으면 모든 요청 거부 |
| `MANUAL_REVIEW_ALL` | `true` | 초기 300건까지 전부 수동 검수 |
| `PORT` / `BIND_ADDRESS` | `8080` / `127.0.0.1` | 같은 VM의 Next.js만 접근 |

## Oracle Cloud VM 배포 (사이트와 같은 VM)

사이트(Next.js)가 이미 도는 VM에 같이 올립니다. 파일은 `deploy/oracle/`에 있습니다.

| 파일 | 역할 |
| --- | --- |
| `setup-salary-api.sh` | 1회 설정. Java 21 설치, `/opt/salary-api/env` 생성, INTERNAL_TOKEN을 VM 안에서 생성해 두 env 파일에 넣음, systemd·sudoers 등록 |
| `salary-api.service` | systemd 유닛. `-Xmx192m`, SerialGC, C1만 사용. `DATABASE_URL`이 없으면 기동하지 않음 |
| `salary-api-deploy.sh` | Actions가 보낸 jar 설치, 헬스체크 실패 시 이전 jar로 롤백 |
| `.github/workflows/deploy-salary-api.yml` | `server/**`가 main에 들어오면 jar 빌드 후 배포 (수동 실행도 가능) |

순서 (오너):

1. **Neon 프로젝트 만들기**: neon.tech에서 무료 프로젝트를 만들고(리전은 가까운 곳), 연결 정보를 확인합니다.
2. **VM에서 1회 설정**: `sudo -u apf git -C /opt/apf/repo pull --ff-only && sudo bash /opt/apf/repo/deploy/oracle/setup-salary-api.sh`
3. **DB 접속 정보 넣기**: `sudo nano /opt/salary-api/env`에 `DATABASE_URL=jdbc:postgresql://<호스트>/neondb?sslmode=require`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` 3줄. 비밀값은 VM 안에서만 다룹니다(채팅·깃 금지).
4. **배포**: GitHub Actions에서 `Deploy salary-api` 실행. 첫 기동 때 Flyway가 테이블을 만듭니다.
5. **확인**: VM에서 `curl -s http://127.0.0.1:8080/actuator/health` → `{"status":"UP"}`
6. **제보 켜기**: 저장소 Variables에 `NEXT_PUBLIC_SALARY_SUBMISSIONS=on`을 넣고 `Deploy to Oracle VM` 재실행.

메모리: Next.js(힙 상한 640MB, 실사용 200~300MB)와 salary-api(실사용 250~300MB 예상)를 합치면 RAM 1GB를 넘을 수 있어 스왑 2GB에 기댑니다. 트래픽이 적어 문제는 없을 것으로 보지만, `free -m`에서 스왑이 1GB 넘게 계속 차 있으면 `-Xmx`를 낮추거나 A1(Arm) 서버로 옮깁니다.

## 검수

초기에는 관리자 화면 없이 Neon 콘솔에서 처리합니다.

```sql
SELECT id, occupation_slug, country_code, experience_band, company_type, base_salary, currency, submitted_month
FROM salary_submission WHERE status = 'PENDING' ORDER BY id;

UPDATE salary_submission SET status = 'APPROVED' WHERE id IN (...);
UPDATE salary_submission SET status = 'REJECTED' WHERE id IN (...);
```
