# Vercel → Oracle Cloud VM 이전 계획

작성: 2026-12-13. 상태: **준비 완료, 오너 작업 대기**

## 왜 옮기나

- 2026-12-13 02:21 KST, Vercel이 Hobby 팀 `ochanhyeoks-projects`를 정지했다. CDN 요청이 무료 한도(월 100만 건)의 249%였다. 사이트 전체가 내려간 상태.
- Vercel 문서상 정지된 Hobby 팀은 30일이 지나도 저절로 풀리지 않을 수 있다. 다시 넘으면 또 정지된다.
- 요청 수는 페이지 조회 1회에 JS·CSS·폰트·이미지 요청이 여러 개 붙어서 빨리 늘어난다. 4만 개 URL을 크롤러가 돌면 쉽게 수백만 건이 된다.
- Oracle Always Free Arm VM(2026년 6월부터 합계 2 OCPU · 12 GB)은 요청 수 과금이 없다. 연봉 제보 API도 원래 이 VM에 올릴 계획이었다.

검토했지만 고르지 않은 것:
- Vercel Pro(월 $20, 요청 1,000만 건 포함): 가장 빠르지만 오너가 이전을 골랐다. 이전이 늦어지면 임시 대안으로 남겨 둔다.
- Cloudflare Workers + OpenNext: 정적 파일 요청은 무료·무제한이지만 페이지 요청은 Worker 호출이라 무료 하루 10만 건 제한. 어댑터의 Next.js 14 지원이 끝나서 Next 15 이상으로 올려야 한다.
- Cloudflare Pages 정적 export: 무료 플랜 파일 2만 개 제한. 우리 URL은 4만 개가 넘는다.
- Netlify: 무료 300크레딧, 요청 1만 건당 2크레딧. 250만 건이면 500크레딧이라 초과.

## 구성

```
GitHub Actions ──빌드(next build, standalone)──▶ apf.tgz ──scp──▶ VM:/opt/apf/incoming
방문자 ──HTTPS──▶ Caddy(443, 자동 인증서) ──▶ node server.js(127.0.0.1:3000)
                   Oracle VM (Ubuntu)            /opt/apf/current → releases/<sha>
                         └──▶ salary-api(127.0.0.1:8080)  ← 나중에 api.amipaidfairly.com
```

- **빌드는 GitHub Actions에서 한다(2026-12-18 변경).** 오사카 A1 재고가 16시간 넘게 없어 메모리 1GB인 AMD 마이크로로 먼저 띄우기로 했고, 1GB로는 `next build`가 안 돌아가기 때문이다. `next.config.mjs`의 `output: "standalone"` 결과물(서버 + 필요한 node_modules + static + public)만 묶어서 보낸다. A1으로 옮겨도 같은 방식을 쓴다(Arm이면 저장소 변수 `ORACLE_ARCH=arm64`).
- 서버의 `apf-deploy <묶음> <sha>`는 새 릴리스 폴더에 풀고 링크를 바꾼 뒤 헬스체크를 한다. 응답이 없으면 **이전 릴리스로 자동으로 되돌린다.**
- ISR(첫 방문 때 생성되는 페이지)은 VM 디스크(`releases/<sha>/.next/cache`)에 저장된다. 배포하면 새 릴리스에서 다시 생성된다.
- CI는 PR마다 같은 standalone 서버를 띄워 주요 페이지 응답, 404, 색인 정책(noindex)과 메모리 사용량을 확인한다.

## 오너가 할 일 (계정·DNS·비밀값)

0. **VM 만들기 (맥 터미널, 스크립트는 하나만)**
   ```bash
   curl -fsSL -o ~/oci-launch-retry-v3.sh https://raw.githubusercontent.com/ochanhyeok/Am-I-Paid-Fairly/main/deploy/oracle/oci-launch-retry.sh
   chmod +x ~/oci-launch-retry-v3.sh
   caffeinate -i ~/oci-launch-retry-v3.sh ~/.ssh/apf-web.key.pub
   ```
   - 프로세스 하나로 Arm A1(6GB, 이름 `apf-web`)과 AMD 마이크로(1GB, 이름 `apf-micro`)를 번갈아 시도하고, 하나라도 잡히면 IP를 출력하고 끝난다.
   - **두 개를 따로 띄우지 않는다.** 2026-12-18에 A1·마이크로 스크립트를 같이 돌렸더니 같은 계정의 API 한도를 나눠 써서 시도의 절반 이상이 429(요청 제한)였다. 이 스크립트는 429가 나면 대기 시간을 두 배씩 늘리고(최대 10분), 확인용 목록 조회는 10번에 한 번만 한다.
   - 한 종류만: `SHAPES=VM.Standard.A1.Flex ~/oci-launch-retry-v3.sh ~/.ssh/apf-web.key.pub`
   - 둘 다 Always Free다. 마이크로가 먼저 잡히면 그걸로 띄우고, 나중에 A1이 잡히면 옮긴다.
1. **VCN Security List**에 TCP 80, 443 인바운드 허용 (2026-12-17 완료).
2. **VM 최초 설정**: SSH로 들어가서
   ```bash
   ssh -i ~/.ssh/apf-web.key ubuntu@<공인 IP>
   curl -fsSLO https://raw.githubusercontent.com/ochanhyeok/Am-I-Paid-Fairly/main/deploy/oracle/setup.sh
   sudo bash setup.sh
   ```
   Node 20, Caddy, 방화벽, 스왑(메모리 2GB 미만일 때 2GB), `apf` 계정을 만들고, VM을 만들 때 넣은 SSH 공개 키를 `apf`에도 등록한다.
3. **GitHub 저장소 설정** (Settings → Secrets and variables → Actions)
   - Secrets: `ORACLE_HOST` = 공인 IP, `ORACLE_SSH_KEY` = `~/.ssh/apf-web.key` 파일 내용 전체. **채팅에 붙여넣지 말고 GitHub 화면에 직접 넣는다.**
   - Variables: `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_ADSENSE_ID` (예전 Vercel 환경 변수와 같은 공개 값)
   - 그다음 Actions → `Deploy to Oracle VM` → Run workflow. 끝나면 VM에서 `curl -I http://127.0.0.1:3000/`이 200이어야 한다.
4. **DNS 바꾸기**: 도메인 DNS가 지금 Vercel에 있다(정지 중에도 레코드 편집은 됨).
   - Vercel 프로젝트에서 `amipaidfairly.com`과 `www`를 떼고(잠긴 ALIAS 레코드가 사라짐), Vercel DNS에 `A @` → 공인 IP, `A www` → 공인 IP를 추가한다.
   - 반영 후 Caddy가 인증서를 자동 발급한다. `https://amipaidfairly.com` 확인.
5. **환경 변수**: 필요해지면 `/opt/apf/env`(권한 600)에 쓴다. 지금은 비워 둬도 된다. 연봉 제보를 켤 때 `SALARY_API_URL`, `SALARY_API_TOKEN`(서버), `NEXT_PUBLIC_SALARY_SUBMISSIONS`(저장소 변수, 빌드에 들어감).
6. DNS 전환 후 저장소 Variables에 `UPTIME_CHECK=on`을 추가해 가동 확인을 켠다.
7. Search Console: 사이트맵 다시 제출, 핵심 URL 색인 요청 (`docs/TRAFFIC-PLAN.md` 2단계).
8. 이전이 끝나면 Vercel 프로젝트의 Git 연결을 끊거나 프로젝트를 지운다(다시 정지 메일이 오지 않게).

## Cloudflare를 앞에 둘 때 (나중에, 선택)

트래픽이 VM에 부담이 되면 Cloudflare 프록시를 켠다.
- SSL/TLS 모드는 **Full (strict)**. Caddy의 Let's Encrypt 인증서를 그대로 쓰면 된다.
- `/_next/static/*`는 이미 immutable 헤더라 Cloudflare가 캐시한다. HTML은 기본적으로 캐시하지 않는다.
- 봇 차단은 Cloudflare의 Bot Fight Mode로 하면 VM 부하가 준다.

## 코드에서 확인할 것 (Vercel 전용 기능)

- `botid`(Vercel BotID): Vercel 밖에서는 동작하지 않아 2026-12-23 제거했다. 연봉 제보 API는 숨김 필드 + IP당 시간당 5건 제한 + API 중복 해시·수동 검수로 막는다(`src/app/api/submissions/route.ts`).
- `/api/og`(edge runtime, `@vercel/og`): `next start`에서도 동작한다. 이전 후 OG 이미지 확인.
- Vercel 프리뷰 배포가 없어진다. PR 검증은 `npx tsc --noEmit -p .`와 GitHub Actions 빌드(추가 예정)로 대신한다.

## 되돌리기

DNS A 레코드를 Vercel(76.76.21.21)로 되돌리면 된다. 단 Vercel 팀이 다시 활성화돼 있어야 한다(Pro 업그레이드 또는 정지 해제).
