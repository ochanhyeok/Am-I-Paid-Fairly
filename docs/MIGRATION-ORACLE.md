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
방문자 ──HTTPS──▶ Caddy(443, 자동 인증서) ──▶ next start(127.0.0.1:3000)
                   Oracle VM (Ubuntu Arm)        /opt/apf/current → releases/<sha>
                         └──▶ salary-api(127.0.0.1:8080)  ← 나중에 api.amipaidfairly.com
```

- 빌드와 실행은 VM에서 한다(`deploy/oracle/deploy.sh`). 새 릴리스 폴더에서 빌드가 성공한 뒤에만 링크를 바꾸고 재시작하므로, 빌드가 실패해도 기존 사이트는 계속 돈다.
- ISR(첫 방문 때 생성되는 페이지)은 VM 디스크(`.next/cache`)에 저장된다. 배포하면 새 릴리스에서 다시 생성된다.
- main에 머지하면 `.github/workflows/deploy-oracle.yml`이 SSH로 `apf-deploy main`을 실행한다(Secrets가 있을 때만).
- 75MB 배포 용량 제한이 없어지므로, 나중에 `src/lib/ssg-config.ts`의 사전 생성 범위를 넓힐 수 있다(빌드 시간과 디스크만 보면 됨).

## 오너가 할 일 (계정·결제·DNS)

0. **재고 부족(Out of capacity)일 때**: 2026-12-17 오사카에서 실제로 났다. 콘솔에서 VCN Wizard로 "Create VCN with Internet Connectivity"를 먼저 만들고, 맥에서 `deploy/oracle/oci-launch-retry.sh <공개 키.pub>`를 돌리면 재고가 생길 때까지 90초마다 다시 시도한다(OCI CLI·API 키 필요). 공인 IP도 이 스크립트가 붙인다.
1. **VM 만들기**: Oracle 콘솔에서 VM.Standard.A1.Flex, Ubuntu 24.04, **1 OCPU · 6 GB**(나머지는 salary-api용). 부트 볼륨 기본 47 GB. 공인 IP 할당. 한국 리전에 재고가 없으면 다른 리전.
2. **VCN Security List**에 TCP 80, 443 인바운드 허용.
3. VM에 SSH로 들어가서:
   ```bash
   curl -fsSLO https://raw.githubusercontent.com/ochanhyeok/Am-I-Paid-Fairly/main/deploy/oracle/setup.sh
   sudo bash setup.sh
   sudo -u apf apf-deploy      # 첫 빌드 10~20분
   curl -I http://127.0.0.1:3000/   # 200이면 성공
   ```
4. **DNS 바꾸기**: 도메인 DNS가 지금 Vercel에 있다.
   - 방법 A(간단): Vercel 대시보드 Domains에서 `amipaidfairly.com`과 `www`의 A 레코드를 VM 공인 IP로 바꾼다(기존 Vercel 레코드는 삭제). 팀이 정지된 상태에서 DNS 편집이 되는지 먼저 확인.
   - 방법 B: 편집이 안 되면 네임서버를 Cloudflare(무료)로 옮기고 거기서 A 레코드를 만든다. 처음에는 프록시(주황 구름)를 **끄고** 회색 구름(DNS only)으로 시작한다.
   - 반영 후 Caddy가 인증서를 자동 발급한다. `https://amipaidfairly.com` 확인.
5. **자동 배포 연결**(선택): VM에서 `sudo -u apf ssh-keygen -t ed25519 -f /home/apf/.ssh/deploy -N ""`, 공개 키를 `/home/apf/.ssh/authorized_keys`에 추가하고, 개인 키를 GitHub 저장소 Secrets `ORACLE_SSH_KEY`, 공인 IP를 `ORACLE_HOST`에 넣는다.
6. **환경 변수**: 필요해지면 `/opt/apf/env`(권한 600)에 쓴다. 지금은 비워 둬도 된다. 연봉 제보를 켤 때 `NEXT_PUBLIC_SALARY_SUBMISSIONS`, `SALARY_API_URL`, `SALARY_API_TOKEN`.
7. DNS 전환 후 저장소 Settings → Variables에 `UPTIME_CHECK=on`을 추가해 가동 확인을 켠다.
8. 이전이 끝나면 Vercel 프로젝트의 Git 연결을 끊거나 프로젝트를 지운다(다시 정지 메일이 오지 않게).

## Cloudflare를 앞에 둘 때 (나중에, 선택)

트래픽이 VM에 부담이 되면 Cloudflare 프록시를 켠다.
- SSL/TLS 모드는 **Full (strict)**. Caddy의 Let's Encrypt 인증서를 그대로 쓰면 된다.
- `/_next/static/*`는 이미 immutable 헤더라 Cloudflare가 캐시한다. HTML은 기본적으로 캐시하지 않는다.
- 봇 차단은 Cloudflare의 Bot Fight Mode로 하면 VM 부하가 준다.

## 코드에서 확인할 것 (Vercel 전용 기능)

- `botid`(Vercel BotID): 연봉 제보 API에서만 쓴다. 기능이 꺼져 있어(`NEXT_PUBLIC_SALARY_SUBMISSIONS` 미설정) 당장은 영향 없음. 제보를 켜기 전에 Cloudflare Turnstile 같은 대안으로 바꿔야 한다.
- `/api/og`(edge runtime, `@vercel/og`): `next start`에서도 동작한다. 이전 후 OG 이미지 확인.
- Vercel 프리뷰 배포가 없어진다. PR 검증은 `npx tsc --noEmit -p .`와 GitHub Actions 빌드(추가 예정)로 대신한다.

## 되돌리기

DNS A 레코드를 Vercel(76.76.21.21)로 되돌리면 된다. 단 Vercel 팀이 다시 활성화돼 있어야 한다(Pro 업그레이드 또는 정지 해제).
