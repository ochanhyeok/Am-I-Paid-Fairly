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
          <li>미국 노동통계국의 직업별 임금(OEWS) 중위값을 출발점으로 삼습니다.</li>
          <li>OECD가 발표하는 각국 평균임금을 미국 평균임금과 비교한 비율로 조정합니다.</li>
          <li>업종별로 임금 수준이 다른 점을 반영해 직업별 보정계수를 곱합니다.</li>
          <li>98개 도시는 생활비 계수를 곱하고, 주요 테크 허브의 IT 직군에는 1.08배를 적용합니다.</li>
        </ol>
        <p className="text-sm text-slate-400">
          국가 연봉 = BLS 기준 연봉 × OECD 국가 비율 × 업종 보정계수. 도시 연봉 = 국가 연봉 × 생활비 계수 × 테크 허브 보정. 빅맥 환산 연봉 = 명목 연봉 × (미국 빅맥 가격 ÷ 현지 빅맥
          가격).
        </p>
      </section>

      <section className="space-y-4 mb-10">
        <h2 className="text-xl font-bold text-slate-100">공식 통계로 보정한 국가</h2>
        <p>공식이 검증된 급여 데이터와 크게 어긋나는 경우에는 보정합니다. 2026년 12월 기준으로 다음 국가의 IT 직군을 보정했습니다.</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>한국: 고용보험 기반 잡플래닛 2026년 소프트웨어 개발 직군 평균(약 5,500만 원). 공식만으로는 약 9,600만 원이 나와 대기업 수준에 가까웠습니다.</li>
          <li>일본: 후생노동성 2025년 임금구조기본통계의 소프트웨어 개발자(약 580만 엔)</li>
          <li>스웨덴: 스웨덴 통계청 2025년 소프트웨어·시스템 개발자 평균(월 약 SEK 55,500)</li>
          <li>핀란드: 핀란드 통계청 2024년 민간 부문 소프트웨어 개발자 평균(월 약 €4,445)</li>
          <li>덴마크: 덴마크 통계청 2024년 소프트웨어 개발자 평균(연금 포함 월 약 DKK 67,000)</li>
          <li>스페인: 스페인 통계청(INE) 2022년 ICT 전문가 중위값을 임금 상승률로 갱신(연 약 €45,900)</li>
        </ul>
        <p>각 국가의 소프트웨어 아키텍트도 같은 비율로 조정했습니다.</p>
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
