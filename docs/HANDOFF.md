# HANDOFF — 현재 상태와 다음 할 일

마지막 갱신: 2026-12-12. 새 세션은 이 문서의 **"다음 할 일"** 부터 이어가면 된다. 작업 규칙은 루트 `CLAUDE.md`를 따른다. 작업을 마치면 이 문서를 갱신해 PR에 포함한다.

## 1. 목표와 일정
- 목표: amipaidfairly.com 트래픽을 키워 부업 수익화
- 2026년 1월 중순: AdSense 재신청과 Vercel Pro 전환(오너가 직접)
- 도메인 만료일은 2027-02-08. 자동갱신 설정은 오너가 할 일
- 예약 작업: 2026-12-18 10:17 KST에 Search Console 색인 상태 점검(trig_014Rd6HXtGY9VnrfLiSc4KQE)

## 2. 지금까지 한 일 (PR 순서)
| PR | 내용 |
| --- | --- |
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
1. **블로그 한국어 번역 배치**: 현재 28편 번역됨(한국 개발자 연봉, 비자 가이드 16편, Top 10 3편, 세금 글 3편, 도시·지역 비교 3편, 이주·원격 근무 2편). `ko-translated-slugs.ts` 참고.
   - 다음 순서: `best-european-countries-for-tech-workers-complete-guide`, `digital-nomad-salary-guide-2026`, `cost-of-living-vs-salary-why-100k-isnt-always-better`, `50000-salary-lifestyle-10-countries`, `most-overvalued-undervalued-salaries-world`, 이후 나머지(`node -e`로 blog-posts.ts slug와 ko-translated-slugs.ts를 비교하면 남은 글 목록이 나온다).
   - 블로그 수치를 고칠 때 세금 계산은 `src/lib/tax` 엔진 값과 맞춘다(독일 €92k 실수령 약 €54.3k 등).
   - 방법: `blog-posts-ko.ts`에 `{slug,title,description,excerpt,sections}`를 추가하고 `ko-translated-slugs.ts`에도 slug를 추가한다. 숫자와 출처는 원문 그대로 옮긴다.
   - 한국어 비자 허브는 번역본이 있으면 자동으로 `/ko/blog/<slug>`로 연결한다(`KO_POST_SLUGS` 확인).
2. **참여 지표 확인(1~2주 후)**: GA 이벤트 `take_home_country`, `result_take_home_click`, `result_next_click`, `offer_country`, `quiz_start`, `quiz_complete`, `quiz_share`
3. **세금 엔진 확장**: 캐나다, 네덜란드(30% 룰 옵션), 아일랜드, 프랑스, 스페인 순. 각국 공식 세율로 기준값을 먼저 검증한다.
4. **한국어판 확장 후보**: `/ko/rankings/[직업]`, `/ko/cities`, 한국어 퍼센타일 계산기(현재는 영어판 `/result`로 안내함)
5. **연봉 제보 기능 오픈**: Oracle VM 배포는 오너가 한다(`server/README.md` 참고). 배포 후 Vercel에 `NEXT_PUBLIC_SALARY_SUBMISSIONS=on`, `SALARY_API_URL`, `SALARY_API_TOKEN`을 설정한다.
6. **프랑스 데이터**: 모델값 €72.1k가 높아 보이지만 직업별 공식 출처가 없어 보정을 보류했다. 출처를 찾으면 보정한다.

## 4. 오너가 할 일 (Claude가 대신하지 않음)
- GeekNews Show GN과 HN Show HN 게시: 초안은 Claude Doc 런치 키트의 "외부 링크용 공유 글" 섹션
- Reddit 모더레이터 답장 확인
- Oracle 서버 배포, 도메인 자동갱신, 회사 겸업 규정 확인
- 1월 중순 AdSense 재신청과 Vercel Pro 전환

## 5. 알려진 한계와 주의점
- Search Console: 가이드 페이지 다수가 "크롤링됨 - 현재 색인이 생성되지 않음" 상태다. 원인은 도메인 권위 부족이므로 외부 백링크가 핵심이다. 색인 요청 할당량은 17:00 KST에 초기화된다.
- 블로그 수치를 고칠 때는 사이트 데이터(`salaries.json`, `city-salaries.json`)와 맞춘다. 영어 글은 `/tmp`의 감사 헬퍼에 의존하지 않고 직접 수정하면 된다.
- 계산기는 비과세 수당·연말정산 추가 공제·지방 특례를 반영하지 않는 추정치다(페이지에 명시).
- 한국어 헤더 링크가 늘면 모바일에서 넘칠 수 있으니 확인한다.
