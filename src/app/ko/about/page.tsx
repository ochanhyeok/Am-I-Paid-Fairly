import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/i18n/ko";

const title = "소개 및 데이터 방법론 | Am I Paid Fairly?";
const description =
  "42개국·175개 직업의 연봉을 비교하는 무료 사이트 Am I Paid Fairly의 소개와 연봉 추정 방법, 데이터 출처, 보정 방식, 한계를 설명합니다.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE}/ko/about`,
    languages: { en: `${SITE}/about`, ko: `${SITE}/ko/about`, "x-default": `${SITE}/about` },
  },
  openGraph: { title, description, url: `${SITE}/ko/about`, siteName: "Am I Paid Fairly?", locale: "ko_KR", type: "website" },
};

export default function KoAboutPage() {
  return keepNumbers(
    <main className="max-w-3xl mx-auto px-4 py-12 text-slate-300 leading-relaxed">
      <nav className="text-sm text-slate-500 mb-8">
        <Link href="/ko" className="hover:text-slate-300">홈</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">소개</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-4">Am I Paid Fairly? 소개</h1>
      <p className="text-slate-400 mb-10">같은 직업이 나라마다 얼마를 받는지, 구매력까지 고려하면 어떤지 한곳에서 확인할 수 있는 무료 연봉 비교 사이트입니다.</p>

      <section className="space-y-4 mb-10">
        <h2 className="text-xl font-bold text-slate-100">만든 이유</h2>
        <p>
          해외 취업을 알아보던 중, 같은 직업의 나라별 연봉을 구매력까지 반영해 비교해 주는 도구가 없다는 걸 알게 됐습니다. 글래스도어는 개별 회사 중심이고, 페이스케일은 가입이 필요하며,
          넘베오는 생활비는 다루지만 직업별 연봉은 다루지 않습니다.
        </p>
        <p>
          그래서 미국 노동통계국(BLS), OECD 평균임금, 세계은행 GDP, 이코노미스트 빅맥 지수를 결합해 42개국·98개 도시의 직업별 연봉을 추정하는 사이트를 만들었습니다. 로그인도, 유료 결제도
          없습니다. 만든 사람은 한국의 Java/Spring 백엔드 개발자 오찬혁입니다.
        </p>
      </section>

      <section className="space-y-4 mb-10">
        <h2 className="text-xl font-bold text-slate-100">연봉은 어떻게 추정하나요?</h2>
        <ol className="list-decimal pl-5 space-y-2">
          <li>미국 노동통계국(BLS)의 직업별 중위임금(2025년 5월)에서 출발합니다. 데브옵스 엔지니어나 CFO처럼 딱 맞는 직업이 없으면 가장 가까운 직업을 씁니다.</li>
          <li>나라별 평균임금(OECD, 현지 통화)을 시장 환율로 바꿔 미국과의 비율을 구합니다. 인도·중국·싱가포르·브라질은 각국 통계나 국제노동기구(ILO) 자료를 씁니다.</li>
          <li>관리자, 전문직, 기능직 같은 직업군이 그 나라 평균보다 얼마나 더 받는지를 ILO 자료로 구해 미국과 비교합니다. 자료가 없는 일본·캐나다·뉴질랜드는 비슷한 고소득국의 중앙값을 씁니다.</li>
          <li>간호사, 의사, 교사, 소프트웨어 개발자는 나라별 공식 수치가 있으면 그 값에 맞춥니다.</li>
          <li>98개 도시는 생활비 계수를 곱하고, 주요 테크 허브의 IT 직군에는 1.08배를 적용합니다. 도시 임금이 생활비를 그대로 따라가지는 않아서 가장 거친 단계예요.</li>
        </ol>
        <p className="text-sm text-slate-400">
          국가 연봉 = 미국 중위임금 × (그 나라 평균임금 ÷ 미국 평균임금) × (직업군 임금 비율의 미국 대비 값). 빅맥 환산 연봉 = 연봉 × (미국 빅맥 가격 ÷ 현지 빅맥 가격)이고, 빅맥 가격은 이코노미스트
          2026년 7월 자료입니다. 지수에 없는 룩셈부르크와 아이슬란드의 빅맥 가격은 저희가 추정했습니다.
        </p>
        <p className="text-sm text-slate-400">
          환율은 유럽중앙은행 기준환율의 2026년 10~12월 평균(1달러에 약 1,335원, 159엔)을 씁니다. 물가가 빠르게 오르는 튀르키예는 그 임금을 받은 해의 환율로 바꿉니다.
        </p>
      </section>

      <section className="space-y-4 mb-10">
        <h2 className="text-xl font-bold text-slate-100">공식 통계에 맞춘 직업</h2>
        <p>소프트웨어 개발자는 아래 나라에서 발표된 수치에 맞췄고, 같은 나라의 다른 IT 직군도 같은 비율로 조정했습니다. 2025년 이전 수치는 그 나라 임금 상승률만큼 올려서 씁니다.</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>한국: 고용보험 기반 잡플래닛 2026년 개발 직군 평균(약 5,500만 원)</li>
          <li>일본: 후생노동성 2025년 임금구조기본통계(약 580만 엔)</li>
          <li>독일 월 €5,907, 영국 연 £54,700, 네덜란드 시급 €34.80, 스위스 연 약 CHF 113,000</li>
          <li>스웨덴 월 SEK 55,500, 노르웨이 연 NOK 979,440, 덴마크 월 DKK 66,986(연금 포함), 핀란드 월 €4,445</li>
          <li>캐나다 시급 C$56.49, 호주 주 A$2,537, 싱가포르 월 S$7,808</li>
          <li>스페인 연 약 €45,900, 폴란드 월 PLN 13,900, 체코 월 CZK 113,200, 이스라엘 월 ILS 36,052, 중국 연 약 18만 8천 위안(IT 업종 평균), 브라질 월 R$8,432</li>
          <li>인도: 공식 통계가 없어 인포시스와 TCS가 공시한 직원 중위 연봉의 평균(약 98만 루피)</li>
        </ul>
        <p>나머지 나라의 개발자 연봉은 위 나라들의 관계로 추정합니다. 평균임금이 낮은 나라일수록 개발자가 평균보다 더 많이 받는 경향이 있거든요.</p>
        <p>간호사와 의사는 OECD 보건통계, 교사는 OECD 교육지표에 실린 나라별 보수를 씁니다. 발표하지 않는 나라는 위의 일반 공식을 적용했습니다.</p>
        <p>
          2026년 12월에 계산 방식을 바꿨습니다. 전에는 물가를 반영한 OECD 달러(PPP) 임금을 시장 환율 달러처럼 써서 임금이 낮은 나라의 연봉이 높게 나왔어요. 직접 정한 업종 계수도 ILO 자료로 바꿔서 많은 수치와
          순위가 달라졌습니다.
        </p>
      </section>

      <section className="space-y-4 mb-10">
        <h2 className="text-xl font-bold text-slate-100">한계</h2>
        <p>
          모든 수치는 추정치입니다. 실제 연봉은 회사 규모, 경력, 지역, 성과급과 주식 보상에 따라 크게 달라집니다. 빅맥 환산은 이해하기 쉬운 물가 지표일 뿐, 세계은행 구매력평가(PPP)와 같지 않고
          주거비·세금·의료비를 반영하지 않습니다. 구인 공고는 수집하지 않습니다. 이용자가 익명으로 제보한 연봉은 따로 집계하고, 이 추정치에는 섞지 않아요.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-100">더 보기</h2>
        <p>
          데이터 출처 링크와 자세한 설명은{" "}
          <Link href="/about" hrefLang="en" className="text-blue-400 hover:text-blue-300 underline">영어판 About 페이지</Link>에 있습니다. 문의는{" "}
          <Link href="/contact" hrefLang="en" className="text-blue-400 hover:text-blue-300 underline">Contact 페이지</Link>를 이용해 주세요.
        </p>
      </section>
    </main>
  );
}
