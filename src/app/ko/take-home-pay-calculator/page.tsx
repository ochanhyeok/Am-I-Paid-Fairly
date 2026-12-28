import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import TakeHomeCalculator from "@/components/TakeHomeCalculator";
import { buildTaxCountryMeta } from "@/lib/tax/meta";
import { TAX_SOURCES } from "@/lib/tax";
import { SITE } from "@/i18n/ko";

const URL = `${SITE}/ko/take-home-pay-calculator`;
const title = "연봉 실수령액 계산기 — 한국·미국·일본 등 7개국 세후 비교 (2026)";
const description =
  "2026년 세율과 4대보험 요율로 연봉 실수령액을 계산하고, 같은 연봉이 미국·영국·독일·일본·싱가포르·호주에서는 세후 얼마인지 한 번에 비교하세요.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: {
    canonical: URL,
    languages: { en: `${SITE}/take-home-pay-calculator`, ko: URL, "x-default": `${SITE}/take-home-pay-calculator` },
  },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", locale: "ko_KR", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function KoTakeHomePage() {
  const { countries, usBigMac } = buildTaxCountryMeta("ko");
  return keepNumbers(
    <main className="max-w-4xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/ko" className="hover:text-slate-300">홈</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">실수령액 계산기</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-3">연봉 실수령액 계산기 (2026)</h1>
      <p className="text-slate-400 leading-relaxed mb-8">
        세전 연봉을 넣으면 나라별 소득세와 사회보험료(한국은 4대보험)를 뺀 예상 실수령액을 보여 줍니다. 같은 연봉이 다른 6개국에서는 얼마가 남는지도 함께 비교해 보세요. 기본값은
        나라별 소프트웨어 엔지니어 연봉 추정치입니다.
      </p>
      <TakeHomeCalculator locale="ko" countries={countries} usBigMac={usBigMac} />

      <Link
        href="/ko/savings-simulator"
        className="mt-8 block rounded-2xl border border-emerald-800/60 bg-emerald-950/20 p-5 hover:border-emerald-500 transition-colors"
      >
        <p className="font-semibold text-emerald-200">10년이면 얼마나 모일까?</p>
        <p className="text-sm text-slate-400 mt-1">
          실수령액은 1년 치 숫자예요. 10년 자산 시뮬레이터는 생활비, 연봉 인상, 투자 수익까지 넣어서 7개국 10년을 비교해요. →
        </p>
      </Link>

      <section className="mt-12 text-sm text-slate-400 leading-relaxed space-y-3">
        <h2 className="text-lg font-bold text-slate-100">계산 방법</h2>
        <p>
          부양가족 없는 1인, 근로소득만 있는 경우를 가정해 2026년 소득세율과 근로자 부담 사회보험료를 적용했습니다. 한국은 국민연금 4.75%(기준소득월액 상한
          적용), 건강보험 3.595%, 장기요양보험(건강보험료의 13.14%), 고용보험 0.9%와 근로소득공제·근로소득세액공제, 보험료 소득공제와 표준세액공제 중 유리한 쪽, 지방소득세를 반영했습니다.
          비과세 수당, 식대, 연말정산 추가 공제는 반영하지 않아 실제 월급 명세서와 다를 수 있습니다.
        </p>
        <p>
          미국은 표준공제 기준이고, 영국은 잉글랜드 세율, 독일은 세율등급 I·교회세 없음, 일본은 도쿄 협회건보·40세 미만, 싱가포르는 CPF 체크를 하지 않으면
          외국인 근로자 기준입니다. 환율은 사이트의 연봉 비교와 같은 값을 쓰고, 구매력은 빅맥 가격 비율로 계산합니다.
        </p>
        <p>
          여러 오퍼를 비교하려면{" "}
          <Link href="/ko/offer-comparison" className="text-emerald-400 hover:text-emerald-300">해외 오퍼 비교기</Link>를, 나라별 연봉이 궁금하다면{" "}
          <Link href="/ko/salary/software-engineer" className="text-emerald-400 hover:text-emerald-300">직업별 연봉 비교</Link>나{" "}
          <Link href="/ko/visa-salary-thresholds" className="text-emerald-400 hover:text-emerald-300">개발자 비자 연봉 기준</Link>도 확인해 보세요.
        </p>
        <h2 className="text-lg font-bold text-slate-100 pt-4">출처</h2>
        <ul className="list-disc pl-5 space-y-1">
          {TAX_SOURCES.map((s) => (
            <li key={s.country}>{s.ko}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
