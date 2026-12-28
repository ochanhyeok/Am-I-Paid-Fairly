# HANDOFF — 현재 상태와 다음 할 일

마지막 갱신: 2026-12-18. 새 세션은 이 문서의 **"다음 할 일"** 부터 이어가면 된다. 작업 규칙은 루트 `CLAUDE.md`를 따른다. 작업을 마치면 이 문서를 갱신해 PR에 포함한다.

## 0. 서버 이전 완료 (2026-12-19)
- 12/13 Vercel Hobby 정지(CDN 요청 249%) → 12/19 Oracle Cloud Always Free **AMD 마이크로**(`apf-micro`, x86, 1GB+스왑 2GB, 공인 IP 129.225.205.151)로 복구. 오사카 A1은 재고 부족으로 못 잡았다(재시도 202번째에 마이크로가 먼저 잡힘).
- 배포: main 머지 → `Deploy to Oracle VM`이 Actions에서 standalone 빌드 → VM `apf-deploy` 설치(헬스체크 실패 시 롤백). 저장소 Secrets `ORACLE_HOST`, `ORACLE_SSH_KEY`, Variables `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_ADSENSE_ID` 설정 완료. `ORACLE_ARCH`는 비워 둠(x86).
- DNS: Vercel DNS에 `A @`, `A www` → 129.225.205.151. 프로젝트에서 도메인을 뗐고, Vercel이 남기는 기본 ALIAS보다 A 레코드가 우선 적용됨(구글 DNS로 확인). TXT(Search Console)·CAA는 유지.
- 라이브 확인(12/19 23시): 홈, /ko, www→루트 리디렉션, 새 한국어 글과 내부 링크, `/cities/seoul` noindex, sitemap 261 URL.
- 남은 일: Search Console 사이트맵 재제출·핵심 URL 색인 요청(TRAFFIC-PLAN 2단계), A1이 잡히면 이전(`ORACLE_ARCH=arm64`), 1월 Cloudflare 도메인 이전(오너).

## 0-1. 트래픽 점검 결과 (2026-12-18)
- Search Console: 색인 1개, '크롤링됨 - 색인 안 됨' 972, 검색 클릭 0. GA4 6월~: 세션 228(자연 검색 0, 참여 4). 실제 방문자는 사실상 0이었다.
- 원인과 단계별 계획, 측정 지표는 **`docs/TRAFFIC-PLAN.md`**. 1단계(사이트맵 788→255, noindex 확대)와 Caddy 봇 차단은 PR #66.
- 이전 직후 Search Console 작업(사이트맵 재제출, 핵심 URL 색인 요청)은 TRAFFIC-PLAN 2단계 참고.

## 1. 목표와 일정
- 목표: amipaidfairly.com 트래픽을 키워 부업 수익화
- 2026년 1월 중순: AdSense 재신청(오너가 직접). Vercel Pro 대신 Oracle 이전으로 방향 변경. 단, 색인·방문이 생긴 뒤로 미루는 걸 권장(TRAFFIC-PLAN 5단계)
- 도메인 만료일은 2027-02-08. 자동갱신 설정은 오너가 할 일
- 예약 작업: 2026-12-18 10:17 KST에 Search Console 색인 상태 점검(trig_014Rd6HXtGY9VnrfLiSc4KQE)

## 2. 지금까지 한 일 (PR 순서)
| PR | 내용 |
| --- | --- |
| #87 | 개인정보: 연봉을 주소에서 제거(`src/lib/private-amount.ts`, 결과는 `POST /api/result`), 공유 링크는 백분위만, 시뮬레이터 링크는 `#` 뒤에만 금액. 개인정보처리방침 새로 씀(영/한 `/ko/privacy`), 유럽 시간대 동의 창(`ConsentGate`), 제보 동의 문구, 제보 3년 뒤 자동 삭제(`RetentionJob`), Caddy 접속 기록에서 연봉 제거·IP 앞부분만 저장. 평균과 크게 다른 연봉에서 결과 화면이 깨지던 버그 수정 |
| #86 | 개인정보처리방침을 고치는 동안 연봉 제보를 닫음(화면·API). **다시 열려면** `deploy-oracle.yml`의 `NEXT_PUBLIC_SALARY_SUBMISSIONS`를 `vars` 값으로 되돌린다. 조건: 서버에 `apply-caddy.sh` 적용, 소규모 통계 차분 공격 방지 |
| ~#20 | 초기 구축, SEO, 블로그, 비자 가이드 일부, 한국 연봉 보정(Jobplanet), 연봉 제보 API(server/) |
| #21–#26 | 비자 가이드 스위스·스페인·프랑스 추가(허브 16개국), 핀란드·덴마크·스페인 공식 통계 보정, 15개국 감사 |
| #27 | 홈 가이드 링크, 사이트맵 lastmod 고정, 데이터 갱신일 표기 |
| #28 | 사이트 감사: soft-404를 notFound로, 자동 FAQ 제거, og:url, 허위 글 삭제, 오래된 수치 수정 |
| #29 | `dynamicParams=false`로 진짜 404 반환 |
| #30–#33 | **블로그 52편 전수 팩트체크**: 사이트 데이터와 일치시키고, 검증 불가 수치를 제거했으며, 각 글에 Sources 섹션 추가 |
| #34 | 한국어판 1단계: `/ko`, `/ko/salary/[직업]`(175), `/ko/countries`, 헤더 언어 전환, hreflang, 사이트맵 |
| #35 | 한국어판 2단계: `/ko/visa-salary-thresholds`, `/ko/about`, `/ko/blog` 인프라와 첫 번역 글 |
| #36 | **세후 실수령액 계산기** `/take-home-pay-calculator`, `/ko/take-home-pay-calculator`(7개국 2026 세금 엔진) |
| #37 | 결과 페이지에 실수령액 카드와 "Keep exploring" 추가 |
| #38 | 해외 오퍼 비교기(`/offer-comparison`), 연봉 퀴즈(`/salary-quiz`)(EN/KO), 이 인수인계 문서 |
| #39 | 블로그 한국어 번역 1차: 비자 가이드 7편(일본·독일·네덜란드·영국·싱가포르·캐나다·미국), 한국어 비자 허브가 번역본으로 연결 |
| #85 | 비교 페이지의 이주 링크가 `-to-` 주소(없는 페이지)로 가던 버그 수정, 옛 주소는 `-vs-`로 308. 없는 주소가 200 "Not Found"로 나와 상태 코드 점검에 안 걸렸다 → CI가 제목까지 확인. GA4 12/21~27 조회 331 중 182가 이 404 |
| #84 | 아이폰 줄바꿈·입력 전수 점검. 아이폰 WebKit은 keep-all에서 `£40,000`의 쉼표 뒤를 끊으므로 `src/lib/keep-numbers.tsx`가 금액 어절을 nowrap으로 묶는다(**새 `/ko` 페이지는 반환값을 `keepNumbers(...)`로 감쌀 것**). 버그: 빠른 비교 폼이 USD로 안내하고 현지 통화로 계산하던 문제, 나라 왕복 시 금액이 어긋남, `?country=`만 있을 때 통화 뒤섞임, 주세·CPF가 비교표에 안 먹음, `1억 0만 원`, 인기 직업 목록 미표시, 안 뜨던 오류 안내, 한국어 `개발자` 검색, 생활비 0원, 모바일 차트 글자 |
| #83 | 금액 입력칸 공통 컴포넌트 `MoneyInput`: 쉼표 뒤에서 지우면 안 지워지던 문제, 가운데 고치면 커서가 끝으로 튀던 문제 수정. 실수령액·메인 폼·10년 자산·오퍼 비교·제보 카드 전부 적용. 10년 자산 생활비 칸은 비우면 기본값이 다시 채워지던 문제 → 기본값은 placeholder |
| #82 | 한국어 모바일 줄바꿈 점검: `/ko` 전체 `word-break: keep-all`(어절 단위), 금액 단위(만 원·억 원·만 엔) 줄바꿈 없는 공백, 표 셀 숫자 안 끊기게, 국기+나라 이름 한 줄, 비자 기준 표는 모바일에서 카드로. 14개 페이지 390px 확인 |
| #81 | 연봉 제보 개편: 카드 디자인(한/영), 필수 입력 2개(경력·연봉)로 축소·동의 체크박스 제거, 결과 화면 백분위 바로 아래로 이동, 전용 페이지 `/report-salary`·`/ko/report-salary`, 헤더 강조 메뉴·홈·직업 페이지 배너(`ReportCta`), 모바일 헤더 가로 스크롤 |
| #80 | 배포 릴리스 이름에 실행 번호를 붙임. 변수만 바꾸고 같은 커밋을 다시 배포하면 `이미 배포됨`으로 건너뛰던 문제(제보 기능 on이 반영 안 됨) |
| #77 | 연봉 제보 배포 준비: Vercel BotID 제거(Vercel 밖에서 동작 안 함) → 숨김 필드 + IP당 시간당 5건 제한. salary-api를 사이트와 같은 VM에 올리는 systemd 유닛(-Xmx192m)·설치 스크립트·`Deploy salary-api` 워크플로. INTERNAL_TOKEN은 VM에서 생성. API는 외부 비공개(api 서브도메인 불필요) |
| #76 | 새 콘텐츠: 월간 환율 리포트(`/fx-salary-report`, `/ko/fx-salary-report`). ECB 기준환율 90일 XML을 하루 한 번 서버에서 받아(ISR revalidate 86400) 월평균을 내고, 30개 직업 연봉(현지 통화)을 원화·달러로 환산해 지난달과 비교. 실패 시 `src/data/fx-snapshot.json` 사용. 사이트 고정 환율(countries.json)은 보정 때문에 건드리지 않음 |
| #75 | 새 도구: 10년 자산 시뮬레이터(`/savings-simulator`, `/ko/savings-simulator`). 세금 엔진 + 빅맥 물가 비율로 7개국 10년 누적 저축, 두 가지 연봉 가정, 결과 링크 공유 |
| #74 | 7개국 실수령액 글에서 occupationSlug 제거(직업 랭킹 템플릿이 글 위에 붙던 문제) |
| #73 | README·HANDOFF: Oracle AMD 마이크로로 복구 완료 기록 |
| #72 | VM 생성 스크립트: 한 프로세스에서 A1·마이크로 번갈아 시도, 429면 지수 대기(최대 10분), 목록 조회 10회에 1번. 두 스크립트 동시 실행으로 429가 절반 넘게 나던 문제 해결 |
| #71 | 배포 방식 변경: GitHub Actions에서 standalone 빌드 → VM은 설치만(헬스체크 실패 시 자동 롤백). A1 재고 부족(16시간+)으로 AMD 마이크로(1GB) 대안, 스왑·apf SSH 키 설정, 생성 스크립트 SHAPE 옵션, CI에 standalone 스모크 테스트 |
| #70 | 블로그 내부 링크: 도구 링크·관련 글 규칙을 `src/lib/blog-links.ts`로 통합(영·한 공용). 실수령액 글에 계산기 링크, 비자 가이드 16편 → 비자 실수령 글, 한국어판 관련 글을 같은 분류·주제 기준으로(예전엔 모든 글에서 같은 4편) |
| #69 | 새 글: 비자 최소 연봉의 실수령액(독일 블루카드·영국·호주·싱가포르, 한국 평균과 비교). 영·한 동시 |
| #68 | 새 글: 일본 연봉별 실수령액 표(300만~1,200만 엔, 한국 비교, 첫해 주민세 없음). 영·한 동시 |
| #67 | 새 글: 개발자 실수령액 7개국 비교(세금 엔진으로 계산, 영·한 동시). TRAFFIC-PLAN 4단계 첫 글 |
| #66 | 트래픽 점검 후 색인 대상 축소(직업 허브·순위·한국어 직업은 상위 30개만, 도시 페이지 noindex, 사이트맵 788→255), Caddy 봇 차단, `docs/TRAFFIC-PLAN.md` |
| #65 | 영어 문체 2차 정리: 블로그의 남은 AI 티 표현(uncomfortable truth, perfect storm, leverage, isn't just, ultimate 등)과 영어 페이지 본문의 em dash 제거 |
| #64 | 한국어 번역 마무리: AI와 연봉, 변호사 연봉, 사이트 제작기 2편 (69/69 완료) |
| #63 | 한국어 번역: 조종사 연봉, 성별 임금 격차, 해외 이주 재무 가이드 |
| #62 | 한국어 번역: 학위 없는 고연봉 직업, 가성비 도시, 주식 vs 연봉, 금융직 국가 순위 |
| #61 | 한국어 번역: 연봉 협상 3편, 원격 근무 연봉 조정 |
| #60 | 한국어 번역: AI 엔지니어, 데이터 사이언티스트 도시, 의료 인력 부족, 간호사 국가 |
| #59 | 한국어 번역: Big 4 회계사, 엔지니어 국가 비교 |
| #58 | 한국어 번역: 의사·교사 2편·회계사 4편, 영어 회계사 글의 "42개국 모두" 오류 수정(한국 예외) |
| #57 | 한국어 번역: 빅맥 지수·PPP·환율 설명 글 4편 |
| #56 | 한국어 번역: 일본·독일·캐나다·중국·인도 국가 가이드 5편 |
| #53 | 호스팅 이전 준비: Oracle VM 배포 스크립트, CI/배포 워크플로, 이전 계획 문서, README 갱신 |
| #52 | 문체 개선 6차: 나머지 7편 재작성, 문체 재작성 완료 |
| #51 | 문체 개선 5차: 실리콘밸리·아시아·해외 이주·원격 연봉 재작성 |
| #50 | 문체 개선 4차: Top-10 3편·세금 글 3편 재작성 |
| #49 | 문체 개선 3차: 한국어 비자 가이드 나머지 8편 재작성 |
| #48 | 문체 개선 2차: 한국어 비자 가이드 8편 재작성 |
| #47 | 문체 개선 1차: CLAUDE.md에 한/영 문체 규칙 추가, 한국어 2편 재작성, 영어 블로그 전체에서 em dash 199개 제거·AI 상투어(landscape, dramatically, compelling, Here's 등) 교체·괄호 부제 헤딩을 콜론형으로 |
| #46 | 한국어 번역 7차: 과대·과소평가 연봉, 사회초년생 도시, 연봉 백분위. 영어 과대평가 지수 상위국을 데이터에 맞게 수정(스위스·아이슬란드·노르웨이 / 인도·일본·튀르키예·중국) |
| #45 | 한국어 번역 6차: 유럽 IT 국가 가이드, 10만 달러 생활비, 디지털 노마드, 5만 달러 생활. 영어 덴마크 연봉 범위를 데이터값으로, 5만 달러 글의 독일·서울 세후 수치와 결론 순위를 세금 엔진·본문 계산에 맞춤 |
| #44 | 한국어 번역 5차: 실리콘밸리 vs 세계, 아시아 연봉 혁명, 해외 이주 재정 분석, 원격 근무 연봉. 영어 원격 근무·실리콘밸리 글의 미국 세후 수치를 세금 엔진에 맞추고, 아시아 글에 네이버·국세청 출처 추가 |
| #43 | 한국어 번역 4차: 세율 구간, 북유럽 고세율, SF·서울·런던 비교. 영어 북유럽 글의 국가 순위 문장을 데이터에 맞게 수정 |
| #42 | 한국어 번역 3차: 연봉 Top 10(개발자·간호사·의사, 한국어 상위 10개국 표 자동 생성), 10만 달러 세금 글. 영어 글의 독일 실수령액을 세금 엔진 값(약 41%)에 맞춤 |
| #40 | 블로그 한국어 번역 2차: 나머지 비자 가이드 9편(아일랜드·호주·덴마크·스웨덴·노르웨이·핀란드·스위스·스페인·프랑스). 비자 가이드 16편 번역 완료 |

### 검증된 세금 계산 기준값 (`src/lib/tax` 회귀 확인용)
| 국가 | 세전 | 결과 |
| --- | --- | --- |
| 미국 텍사스 | $100k | 실수령 $79,180 (연방세 $13,170) |
| 미국 캘리포니아 | $100k | 실수령 $72,672 |
| 미국 뉴욕시 | $100k | 실수령 $70,787 |
| 영국 | £79k | 소득세 £19,032, NI £3,591 |
| 독일 | €92k | 실수령 약 €54.3k |
| 일본 | ¥5.8M | 실수령 약 ¥4.47M |
| 한국 | ₩55M | 실수령 약 ₩46.0M(월 384만) |
| 한국 | ₩100M | 실수령 약 ₩78.6M |
| 싱가포르(외국인) | S$120k | 소득세 S$7,835 |
| 호주 | A$153k | 실수령 약 A$112k |

회귀 확인: `npx -y tsx scripts/check-tax.ts` (세금 엔진을 고치면 반드시 실행).

## 3. 다음 할 일 (우선순위 순)
0. **한국어 번역 문체 재작성 (완료, PR #48~#52)**: 오너 피드백 "AI 말투 같다"에 따라 기존 번역 35편을 `CLAUDE.md` 문체 규칙대로 전부 다시 썼다(숫자·출처는 그대로). 다음 작업은 남은 34편 신규 번역이며 처음부터 이 문체로 쓴다. 방법: slug 단위로 `blog-posts-ko.ts` 항목을 통째로 추가·교체하고 `ko-translated-slugs.ts`도 같이 고친다.
1. **블로그 한국어판**: 72편 전부 한국어판 있음. 새 글은 영어(`blog-posts.ts`)와 한국어(`blog-posts-ko.ts` + `ko-translated-slugs.ts`)를 같은 PR로 낸다. `ko-translated-slugs.ts` 참고.
   - 다음 순서: 국가 가이드(`working-in-japan-...`, `working-in-germany-...`, `working-in-canada-...`, `software-engineer-salary-china-...`, `working-in-india-...`), 구매력 설명 글(`big-mac-index-...`, `purchasing-power-parity-explained-...`, `how-ppp-...`), 이후 직업별·연봉 협상 글(`node -e`로 blog-posts.ts slug와 ko-translated-slugs.ts를 비교하면 남은 글 목록이 나온다).
   - 블로그 수치를 고칠 때 세금 계산은 `src/lib/tax` 엔진 값과 맞춘다(독일 €92k 실수령 약 €54.3k 등).
   - 방법: `blog-posts-ko.ts`에 `{slug,title,description,excerpt,sections}`를 추가하고 `ko-translated-slugs.ts`에도 slug를 추가한다. 숫자와 출처는 원문 그대로 옮긴다.
   - 한국어 비자 허브는 번역본이 있으면 자동으로 `/ko/blog/<slug>`로 연결한다(`KO_POST_SLUGS` 확인).
2. **참여 지표 확인(1~2주 후)**: GA 이벤트 `take_home_country`, `result_take_home_click`, `result_next_click`, `offer_country`, `quiz_start`, `quiz_complete`, `quiz_share`
3. **세금 엔진 확장**: 캐나다, 네덜란드(30% 룰 옵션), 아일랜드, 프랑스, 스페인 순. 각국 공식 세율로 기준값을 먼저 검증한다.
4. **한국어판 확장 후보**: `/ko/rankings/[직업]`, `/ko/cities`, 한국어 퍼센타일 계산기(현재는 영어판 `/result`로 안내함)
5. **연봉 제보 기능 오픈** (오너): Neon 무료 프로젝트 생성 → VM에서 `sudo -u apf git -C /opt/apf/repo pull --ff-only && sudo bash /opt/apf/repo/deploy/oracle/setup-salary-api.sh` → `/opt/salary-api/env`에 `DATABASE_URL`·`DATABASE_USERNAME`·`DATABASE_PASSWORD` → Actions `Deploy salary-api` 실행 → `curl 127.0.0.1:8080/actuator/health`가 UP → 저장소 Variables `NEXT_PUBLIC_SALARY_SUBMISSIONS=on` → `Deploy to Oracle VM` 재실행. 자세한 건 `server/README.md`. 테스트 제보는 REJECTED, 시드 데이터 금지
6. **프랑스 데이터**: 모델값 €72.1k가 높아 보이지만 직업별 공식 출처가 없어 보정을 보류했다. 출처를 찾으면 보정한다.

## 4. 오너가 할 일 (Claude가 대신하지 않음)
- 서버에 새 Caddy 설정 적용: `sudo -u apf git -C /opt/apf/repo pull --ff-only && sudo bash /opt/apf/repo/deploy/oracle/apply-caddy.sh` (연봉이 든 예전 접속 기록도 이때 지운다)
- 애드센스 승인 뒤 유럽에 광고를 내려면 AdSense "개인 정보 보호 및 메시지"에서 구글 인증 동의 창을 켠다(지금 동의 창은 구글 인증 CMP가 아님)
- 이전 직후 Search Console: 사이트맵 재제출, 핵심 URL 색인 요청, 4xx 항목 '수정사항 확인' (TRAFFIC-PLAN 2단계)
- 한국 개발자 커뮤니티(OKKY, 커리어리, 디스콰이엇)·LinkedIn 공유 (TRAFFIC-PLAN 3단계)
- GeekNews Show GN과 HN Show HN 게시: 초안은 Claude Doc 런치 키트의 "외부 링크용 공유 글" 섹션
- Reddit 모더레이터 답장 확인
- Oracle 서버 배포, 도메인 자동갱신, 회사 겸업 규정 확인
- 1월 중순 AdSense 재신청과 Vercel Pro 전환

## 5. 알려진 한계와 주의점
- Search Console: 가이드 페이지 다수가 "크롤링됨 - 현재 색인이 생성되지 않음" 상태다. 원인은 도메인 권위 부족이므로 외부 백링크가 핵심이다. 색인 요청 할당량은 17:00 KST에 초기화된다.
- 블로그 수치를 고칠 때는 사이트 데이터(`salaries.json`, `city-salaries.json`)와 맞춘다. 영어 글은 `/tmp`의 감사 헬퍼에 의존하지 않고 직접 수정하면 된다.
- 계산기는 비과세 수당·연말정산 추가 공제·지방 특례를 반영하지 않는 추정치다(페이지에 명시).
- 한국어 헤더 링크가 늘면 모바일에서 넘칠 수 있으니 확인한다.
