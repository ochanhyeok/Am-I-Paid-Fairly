import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import OfferComparator from "@/components/OfferComparator";
import { buildTaxCountryMeta } from "@/lib/tax/meta";
import { visaThresholdsForTaxCountries } from "@/lib/tax/visa";
import { SITE } from "@/i18n/ko";

const URL = `${SITE}/ko/offer-comparison`;
const title = "해외 오퍼 비교기 — 나라별 세후 연봉·구매력·비자 기준 비교 (2026)";
const description =
  "한국 오퍼와 해외 오퍼를 나란히 놓고 세후 실수령액, 빅맥 구매력, 개발자 비자 연봉 기준 통과 여부까지 한 번에 비교하세요.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: { canonical: URL, languages: { en: `${SITE}/offer-comparison`, ko: URL, "x-default": `${SITE}/offer-comparison` } },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", locale: "ko_KR", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function KoOfferComparisonPage() {
  const { countries, usBigMac } = buildTaxCountryMeta("ko");
  return keepNumbers(
    <main className="max-w-5xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/ko" className="hover:text-slate-300">홈</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">오퍼 비교기</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-3">해외 오퍼 비교기</h1>
      <p className="text-slate-400 leading-relaxed mb-8">
        해외 오퍼의 숫자가 크다고 더 좋은 제안은 아닙니다. 오퍼를 최대 3개까지 넣고 세후에 얼마가 남는지, 현지에서 얼마나 쓸 수 있는지, 기본 연봉이 개발자 비자
        기준을 넘는지 비교해 보세요.
      </p>
      <OfferComparator
        locale="ko"
        countries={countries}
        usBigMac={usBigMac}
        visaThresholds={visaThresholdsForTaxCountries()}
        visaHref="/ko/visa-salary-thresholds"
      />
      <section className="mt-12 text-sm text-slate-400 leading-relaxed space-y-3">
        <h2 className="text-lg font-bold text-slate-100">계산 방법</h2>
        <p>
          실수령액은{" "}
          <Link href="/ko/take-home-pay-calculator" className="text-emerald-400 hover:text-emerald-300">실수령액 계산기</Link>와 같은 2026년
          세금 엔진을 씁니다(부양가족 없는 1인, 미국은 주세 없음, 싱가포르는 외국인 근로자 기준). 비자 판정은 기본 연봉을{" "}
          <Link href="/ko/visa-salary-thresholds" className="text-emerald-400 hover:text-emerald-300">개발자 비자 연봉 기준</Link> 표의 경력
          개발자 기준과 비교합니다. 싱가포르는 가장 젊은 연령대 기준이라 경력직은 더 높아야 하고, 일본과 미국은 고정 기준이 없습니다.
        </p>
      </section>
    </main>
  );
}
