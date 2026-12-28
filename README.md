# Am I Paid Fairly? - 글로벌 연봉 비교 플랫폼

> 당신의 연봉은 전 세계 같은 직업 대비 상위 몇 %일까?

**[amipaidfairly.com](https://amipaidfairly.com)**

> **현재 상태 (2026-12-19)**: Vercel Hobby 무료 한도 초과로 12/13부터 내려가 있던 사이트를 **Oracle Cloud Always Free VM(AMD 마이크로)으로 옮겨 복구**했습니다. 빌드는 GitHub Actions, 서빙은 VM의 Caddy + Next.js standalone입니다. 자세한 구성은 [`docs/MIGRATION-ORACLE.md`](docs/MIGRATION-ORACLE.md), 작업 이어받기는 [`docs/HANDOFF.md`](docs/HANDOFF.md)부터 읽으세요.

42개국 175개 직업의 연봉을 비교하고, 글로벌 백분위를 확인하고, 다른 나라에서 같은 직업으로 얼마를 받을 수 있는지 알아보세요. 로그인 없이, 완전 무료.

---

## 주요 기능

### 연봉 비교
- 직업 + 국가 + 연봉 입력 → 글로벌 상위 몇 % 인지 즉시 확인
- 42개국 동일 직업 연봉을 세계 지도와 함께 비교
- 빅맥 가격 비율(미국 빅맥 ÷ 현지 빅맥)로 구매력 보정 (사이트의 "PPP"는 세계은행 PPP가 아니라 이 비율)
- 결과 페이지에 세후 실수령액 표시

### 도구
- 실수령액 계산기 (`/take-home-pay-calculator`): 미국(무세·CA·NYC), 영국, 독일, 일본, 한국, 싱가포르, 호주 2026년 세법
- 해외 오퍼 비교기 (`/offer-comparison`): 두 나라 오퍼를 세후·구매력으로 비교
- 월간 환율 리포트 (`/fx-salary-report`, `/ko/fx-salary-report`): 유럽중앙은행 기준환율 월평균으로 39개국 직업별 연봉을 원화·달러로 환산해 지난달과 비교. 하루 한 번 자동 갱신(ISR), 실패 시 저장된 스냅샷
- 익명 연봉 제보 (`/report-salary`, `/ko/report-salary`, 결과 화면 백분위 바로 아래 카드): 필수는 경력·연봉 두 개, 회사 정보는 선택. 승인 제보 5건 이상인 칸만 중앙값·사분위 공개. 헤더 강조 메뉴, 홈·직업별 연봉 페이지 배너로 진입 (`NEXT_PUBLIC_SALARY_SUBMISSIONS=on`일 때만, **2026-12-28부터 잠시 닫음**)
- 10년 자산 시뮬레이터 (`/savings-simulator`, `/ko/savings-simulator`): 직업·연봉·생활비·인상률·수익률을 넣으면 7개국에서 세후 실수령과 물가(빅맥 비율)를 반영해 10년 누적 저축을 비교. "현지 시장 위치 유지"/"같은 연봉(원격)" 두 가정, "링크 복사"로 결과 공유(금액은 주소의 `#` 뒤에만 붙어 서버로 가지 않음)
- 연봉 퀴즈 (`/salary-quiz`)
- 개인정보: 입력한 연봉은 주소·접속 기록·GA에 남기지 않음(`src/lib/private-amount.ts`). 처리방침 `/privacy`, `/ko/privacy`. 유럽 시간대에서는 동의 전까지 GA4·AdSense를 불러오지 않음
- 개발자 비자 연봉 기준 허브 (`/visa-salary-thresholds`)

### 한국어판 (`/ko`)
- 홈, 175개 직업 페이지, 국가, 비자 기준, 소개, 계산기·오퍼 비교기·퀴즈
- 블로그 72편 전부 한국어판 있음 (자연스러운 존댓말, 한국 독자 기준으로 다시 씀). 새 글은 영어·한국어를 함께 낸다
- 영↔한 hreflang, 언어 전환 버튼

### 국가 비교 (40쌍 × 175직업 = 7,000페이지)
- US vs India, UK vs Germany, Korea vs Japan 등 40개 인기 비교 쌍
- 명목 연봉, PPP 보정, 빅맥 구매력 3중 비교

### 도시별 연봉 (98도시 × 175직업 = 17,150페이지)
- 뉴욕, 런던, 도쿄, 서울, 방갈로르 등 98개 글로벌 도시
- 생활비 보정(COL) 기반 실질 연봉 비교

### 도시 비교 (25쌍 × 175직업 = 4,375페이지)
- NYC vs London, SF vs Tokyo, Seoul vs Singapore 등

### Relocation Calculator
- 이직 시 연봉 변화 시뮬레이션 (25개 도시 쌍)
- 5단계 판정: Strong Yes / Yes / Neutral / No / Strong No
- COL 보정, PPP, 빅맥 지수 종합 분석

### 블로그 (영어 72편)
- 국가별 연봉 가이드 (인도, 중국, 독일, 캐나다, 일본, 유럽 테크)
- 직종별 분석 (간호사, 의사, 교사, 변호사, 회계사, 파일럿, AI 엔지니어)
- 재정 가이드 (연봉 협상, 세금, PPP, 환율, 해외이직 재정 계획)
- 트렌드 (원격근무 연봉 조정, AI 영향, 성별 임금격차, 도시 추천)

### 에디토리얼 콘텐츠
- 42개국 country-insights 데이터 기반 국가별 고유 콘텐츠
- Compare 페이지: 연봉 차이 이유, 세금, 커리어, 문화, 생활비 (5섹션)
- Country 페이지: 직업 환경, 세금, 생활비, 핵심 산업 (4섹션)
- Rankings 페이지: 지역 분석, 연봉 요인, 구매력 (3섹션)

### 랭킹
- 175개 직업별 42개국 연봉 순위

---

## 기술 스택

| 레이어 | 기술 |
|--------|------|
| Framework | Next.js 14 (App Router, SSG) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| 지도 | react-simple-maps (SVG Choropleth) |
| 차트 | Recharts |
| 애니메이션 | Framer Motion |
| 배포 | Oracle Cloud Always Free VM(AMD 마이크로, `apf-micro`) + Caddy, GitHub Actions에서 빌드 (`deploy/oracle/`). Vercel은 2026-12 정지 후 도메인 DNS만 사용 |
| 데이터 | JSON 정적 파일 (DB 없음) |
| Analytics | Google Analytics 4 |
| 광고 | Google AdSense (1월 중순 재신청 예정) |
| 제보 API | `server/` Spring Boot 3.5 / Java 21 / Neon Postgres. 사이트와 같은 VM의 127.0.0.1:8080, Next.js만 호출 (`deploy/oracle/setup-salary-api.sh`). Neon 연결 전까지 기본 꺼짐 |

---

## 아키텍처

순수 SSG(정적 사이트 생성) 기반. 데이터베이스 없음.

```
데이터 소스 (BLS, OECD, BigMac Index, World Bank)
  ↓ 수동 큐레이션 + Node.js 스크립트
정적 JSON 데이터 (occupations, countries, salaries, cities, bigmac)
  ↓ Next.js generateStaticParams()
~2,802 SSG pre-built + ~37,950 on-demand ISR
  ↓ Vercel CDN
전 세계 Edge에서 서빙 (ISR: 첫 방문 시 자동 생성 + 캐싱)
```

---

## 페이지 구성 (~40,752 페이지)

| 페이지 타입 | 수량 |
|------------|------|
| 직업별 글로벌 (`/salary/[occ]`) | 175 |
| 직업+국가 (`/salary/[occ]/[country]`) | 7,350 |
| 직업+국가+도시 (`/salary/[occ]/[country]/[city]`) | 17,150 |
| 국가 비교 (`/compare/[occ]/[pair]`) | 7,000 |
| 도시 비교 (`/compare-cities/[occ]/[pair]`) | 4,375 |
| Relocation (`/relocate/[occ]/[pair]`) | 4,375 |
| 랭킹 (`/rankings/[occ]`) | 175 |
| 도시 브라우즈 (`/cities/[city]`) | 98 |
| 블로그 (`/blog/[slug]`) | 72 |
| 한국어판 (`/ko/...`) | 홈·직업 175·블로그 72 외 |
| 기타 (홈, browse, about 등) | ~21 |

> SSG 최적화: Vercel 75MB 배포 크기 제한으로 상위 10개 직업만 빌드타임 생성 (~2,802 SSG).
> 나머지는 on-demand ISR로 첫 방문 시 자동 생성.
>
> **검색 색인 정책 (2026-12)**: 조합형 템플릿 페이지(직업+국가, 도시 상세, 국가·도시 비교, Relocation 쌍, 도시 브라우즈)와 상위 30개 밖의 직업·랭킹·한국어 직업 페이지는 `noindex, follow`. 페이지는 그대로 열리고 내부 링크도 유지된다. 사이트맵은 색인 대상 **255개 URL**만 포함한다. 근거와 계획은 [`docs/TRAFFIC-PLAN.md`](docs/TRAFFIC-PLAN.md).

---

## 데이터 소스

| 소스 | 데이터 |
|------|--------|
| U.S. Bureau of Labor Statistics (BLS) | 직업별 중위 연봉 (미국, 2025년 5월) |
| OECD | 국가별 평균 임금(현지 통화), 간호사·의사·교사 보수 |
| ILOSTAT | 직업군별 상대 임금 |
| 각국 통계청 등 | 소프트웨어 개발자 연봉 (20개국) |
| ECB | 환율 (2026년 10~12월 평균) |
| World Bank | GDP per capita |
| The Economist 빅맥 지수 | PPP + 물가 비교 |
| Numbeo | 도시별 생활비 지수 (COL Multiplier) |

> 원자료는 `data-sources/`에 있고 `node scripts/generate-salaries.mjs && node scripts/generate-city-salaries.mjs`로 `src/data/`를 다시 만듭니다.
>
> 모든 연봉 데이터는 공식 데이터 기반 추정치입니다. 실제 연봉은 경력, 회사, 지역에 따라 다릅니다.

---

## 개발 환경

```bash
# 의존성 설치
npm install

# 개발 서버 (localhost:3000)
npm run dev

# 프로덕션 빌드 (~2,802 SSG + ~37,950 on-demand ISR, 총 ~40,752 페이지)
npm run build

# 도시 연봉 데이터 재생성
node scripts/generate-city-salaries.mjs

# 파비콘 재생성
node scripts/generate-favicon.mjs

# 타입 검사 (PR 전 필수, CI에서도 실행)
npx tsc --noEmit -p .

# 세금 엔진 회귀 테스트
npx -y tsx scripts/check-tax.ts
```

## 배포

- PR을 열면 GitHub Actions `CI`가 타입 검사와 `next build`를 돌립니다.
- main에 머지되면 `Deploy to Oracle VM` 워크플로가 **GitHub Actions에서 빌드**(Next.js `output: "standalone"`)하고, 결과물만 VM으로 보내 `apf-deploy`로 설치합니다. 헬스체크가 실패하면 이전 릴리스로 자동 복구. 서버는 빌드하지 않으므로 메모리 1GB인 Always Free AMD 마이크로에서도 돕니다(저장소 Secrets `ORACLE_HOST`, `ORACLE_SSH_KEY`, Variables `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_ADSENSE_ID` 설정 후).
- PR CI는 같은 standalone 서버를 띄워 주요 페이지·404·색인 정책을 확인합니다.
- VM 생성(재고 부족 시 자동 재시도): `deploy/oracle/oci-launch-retry.sh` (프로세스 하나로 Arm A1과 AMD 마이크로를 번갈아 시도, 429면 대기 시간 자동 증가)
- VM 최초 설정: `deploy/oracle/setup.sh`.
- 가동 확인: `Uptime check` 워크플로가 30분마다 주요 페이지와 TLS 만료를 확인(저장소 변수 `UPTIME_CHECK=on`일 때). 배포 스크립트는 디스크 85% 이상이면 멈추고, 이전 릴리스의 ISR 캐시를 지운다. 자세한 절차는 `docs/MIGRATION-ORACLE.md`.

---

## 프로젝트 구조

```
src/
├── app/
│   ├── page.tsx                          # 랜딩 페이지
│   ├── result/                           # 연봉 비교 결과
│   ├── salary/[occ]/                     # 직업별 글로벌 연봉
│   │   ├── [country]/                    # 직업+국가 상세
│   │   └── [country]/[city]/             # 직업+국가+도시 상세
│   ├── compare/[occ]/[pair]/             # 국가 비교 (US vs India 등)
│   ├── compare-cities/[occ]/[pair]/      # 도시 비교 (NYC vs London 등)
│   ├── relocate/                         # Relocation Calculator
│   ├── rankings/[occ]/                   # 직업별 글로벌 랭킹
│   ├── cities/                           # 도시 브라우즈
│   ├── blog/                             # 블로그
│   └── api/og/                           # OG Image 생성 (Edge)
├── components/                           # 공통 컴포넌트
├── data/                                 # 정적 JSON 데이터 + 블로그 + country-insights
├── lib/                                  # 데이터 로더 + 계산 로직 + SSG 설정
└── types/                                # TypeScript 타입 정의
```

---

## 보안

- CSP (Content Security Policy) — AdSense 호환
- HSTS, X-Frame-Options, X-Content-Type-Options 등 7개 보안 헤더
- TopoJSON: CDN → 로컬 호스팅 (XSS 방지)
- 모든 파라미터 URLSearchParams 새니타이징
- JSON-LD 구조화 데이터 새니타이징
- 이메일 난독화, noopener/noreferrer 외부 링크

---

## SEO

- 모든 페이지 `generateMetadata` + canonical URL
- 색인 대상 축소: 템플릿 페이지는 `noindex, follow`, 사이트맵은 255개 URL (`src/lib/ssg-config.ts`의 `isIndexableOccupation`)
- JSON-LD 구조화 데이터 (Organization, WebSite, WebApplication, FAQPage)
- OG Image 동적 생성 (`/api/og` Edge route)
- sitemap.xml 자동 생성
- robots.txt + 서버(Caddy)에서 SEO·스크래핑 봇 User-Agent 403 차단
- PWA manifest

---

## 라이선스

MIT

---

## 연락처

**Am I Paid Fairly?** — [amipaidfairly.com](https://amipaidfairly.com)
