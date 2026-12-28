import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import { getOccupations, getSalaryEntry, getCountry } from "@/lib/data-loader";
import { KO_OCCUPATIONS, KO_CATEGORIES, koCategory, SITE } from "@/i18n/ko";
import { formatKRW, formatUSD } from "@/i18n/ko-format";
import KoOccupationPicker from "@/components/ko/KoOccupationPicker";
import ReportCta from "@/components/ReportCta";

const title = "내 연봉, 42개국과 비교하면? 직업별 해외 연봉 | AIPF";
const description =
  "175개 직업의 연봉을 한국·미국·일본·독일 등 42개국과 비교하세요. 원화 환산, 국가별 순위, 빅맥 가격으로 본 구매력까지 무료로 제공합니다.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: `${SITE}/ko`,
    siteName: "Am I Paid Fairly?",
    locale: "ko_KR",
    type: "website",
    images: [{ url: "/api/og", width: 1200, height: 630 }],
  },
  alternates: {
    canonical: `${SITE}/ko`,
    languages: { en: SITE, ko: `${SITE}/ko`, "x-default": SITE },
  },
};

const FEATURED = [
  "software-engineer",
  "data-scientist",
  "ai-engineer",
  "web-developer",
  "nurse",
  "doctor",
  "accountant",
  "teacher",
  "pilot",
];

export default function KoHome() {
  const occupations = getOccupations().filter((o) => KO_OCCUPATIONS[o.slug]);
  const items = occupations.map((o) => ({ slug: o.slug, ko: KO_OCCUPATIONS[o.slug], en: o.title }));
  const krRate = getCountry("KR")?.exchangeRate ?? 1335;
  const categories = Object.keys(KO_CATEGORIES).filter((c) => occupations.some((o) => o.category === c));

  return keepNumbers(
    <main className="max-w-5xl mx-auto px-4 py-12">
      <section className="text-center mb-12">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-100 mb-4 leading-tight">
          내 연봉, 42개국과 비교하면
          <br className="hidden sm:block" /> 어느 정도일까?
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto mb-8">
          175개 직업의 연봉을 42개국과 비교합니다. 국가별 순위와 원화 환산, 빅맥 가격으로 환산한 구매력까지 확인하세요. 무료이며 로그인도 필요 없습니다.
        </p>
        <KoOccupationPicker items={items} />
        <ReportCta locale="ko" country="KR" className="mx-auto mt-6 max-w-xl" />
      </section>

      <section className="mb-12">
        <h2 className="text-xl font-bold text-slate-100 mb-4">많이 찾는 직업</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {FEATURED.map((slug) => {
            const kr = getSalaryEntry(slug, "KR");
            const us = getSalaryEntry(slug, "US");
            return (
              <Link
                key={slug}
                href={`/ko/salary/${slug}`}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-600 transition-colors"
              >
                <p className="font-semibold text-slate-100 mb-2">{KO_OCCUPATIONS[slug]}</p>
                <p className="text-sm text-slate-400">
                  한국 {kr ? formatKRW(kr.estimatedSalary * krRate) : "-"}
                </p>
                <p className="text-sm text-slate-500">미국 {us ? formatUSD(us.estimatedSalary) : "-"}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mb-12">
        <h2 className="text-xl font-bold text-slate-100 mb-4">분야별 전체 직업</h2>
        <div className="space-y-6">
          {categories.map((cat) => (
            <div key={cat}>
              <h3 className="text-sm font-semibold text-slate-400 mb-2">{koCategory(cat)}</h3>
              <div className="flex flex-wrap gap-2">
                {occupations
                  .filter((o) => o.category === cat)
                  .map((o) => (
                    <Link
                      key={o.slug}
                      href={`/ko/salary/${o.slug}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-300 hover:text-white hover:border-slate-600"
                    >
                      {KO_OCCUPATIONS[o.slug]}
                    </Link>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-4">
        <Link
          href="/ko/take-home-pay-calculator"
          className="block rounded-xl border border-blue-800/60 bg-blue-950/20 p-5 hover:border-blue-600"
        >
          <p className="font-semibold text-slate-100">연봉 실수령액 계산기 (2026 세율)</p>
          <p className="text-sm text-slate-400 mt-1">내 연봉의 세후 월급과, 같은 연봉이 미국·일본·독일 등에선 얼마 남는지 비교해 보세요. →</p>
        </Link>
      </section>

      <section className="mb-4 grid sm:grid-cols-2 gap-4">
        <Link href="/ko/offer-comparison" className="block rounded-xl border border-slate-700 bg-slate-900/50 p-5 hover:border-slate-500">
          <p className="font-semibold text-slate-100">해외 오퍼 비교기</p>
          <p className="text-sm text-slate-400 mt-1">한국 오퍼 vs 해외 오퍼, 세후·구매력·비자 기준까지 →</p>
        </Link>
        <Link href="/ko/salary-quiz" className="block rounded-xl border border-slate-700 bg-slate-900/50 p-5 hover:border-slate-500">
          <p className="font-semibold text-slate-100">연봉 퀴즈: 어느 나라가 더 줄까?</p>
          <p className="text-sm text-slate-400 mt-1">10문제로 알아보는 세계 연봉 감각 →</p>
        </Link>
      </section>

      <section className="mb-12">
        <Link
          href="/ko/visa-salary-thresholds"
          className="block rounded-xl border border-emerald-800/60 bg-emerald-950/20 p-5 hover:border-emerald-600"
        >
          <p className="font-semibold text-slate-100">개발자 해외 취업 비자 연봉 기준 16개국 (2026)</p>
          <p className="text-sm text-slate-400 mt-1">영국·독일·네덜란드·싱가포르·일본·미국 등에서 비자를 받으려면 연봉이 얼마여야 할까요? →</p>
        </Link>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400 leading-relaxed space-y-3">
        <h2 className="text-lg font-bold text-slate-100">데이터는 어디서 왔나요?</h2>
        <p>
          미국 노동통계국(BLS)의 직업별 중위임금에 나라별 평균임금(시장 환율)과 ILO의 직업군별 임금 비율을 적용해 추정합니다. 간호사, 의사, 교사와 IT 직군은 공식 통계나 검증된 급여 데이터가 있는 나라에서는 그 값에 맞췄습니다. 구매력은 이코노미스트 빅맥 지수의 국가별 빅맥 가격으로 계산합니다.
        </p>
        <p>
          내 연봉이 42개국 중 몇 나라의 추정 연봉보다 높은지 보는 기능은 현재{" "}
          <Link href="/" hrefLang="en" className="text-blue-400 hover:text-blue-300 underline">
            영어판 계산기
          </Link>
          에서 쓸 수 있습니다. 자세한 방법론은{" "}
          <Link href="/ko/about" className="text-blue-400 hover:text-blue-300 underline">
            소개 페이지
          </Link>
          를 참고하세요.
        </p>
      </section>
    </main>
  );
}
