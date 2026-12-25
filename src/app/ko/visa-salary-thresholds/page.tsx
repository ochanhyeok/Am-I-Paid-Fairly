import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import { getCountry, getSalaryEntry } from "@/lib/data-loader";
import { ROWS, ROWS_KO } from "@/data/visa-thresholds";
import { koCountry, SITE } from "@/i18n/ko";
import { KO_POST_SLUGS } from "@/data/blog-posts-ko";

const PAGE_URL = `${SITE}/ko/visa-salary-thresholds`;
const TITLE = "개발자 해외 취업 비자 연봉 기준 16개국 정리 (2026)";
const DESCRIPTION =
  "영국·독일·네덜란드·북유럽·싱가포르·호주·일본·미국 등 16개국에서 소프트웨어 엔지니어가 취업 비자를 받으려면 연봉이 얼마여야 하는지, 현지 평균 연봉과 비교해 정리했습니다.";

export const metadata: Metadata = {
  title: `${TITLE} | AIPF`,
  description: DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
    languages: { en: `${SITE}/visa-salary-thresholds`, ko: PAGE_URL, "x-default": `${SITE}/visa-salary-thresholds` },
  },
  openGraph: { url: PAGE_URL, title: TITLE, description: DESCRIPTION, type: "article", locale: "ko_KR", siteName: "Am I Paid Fairly?" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

function roundTo(value: number, step: number) {
  return Math.round(value / step) * step;
}

function formatLocal(amount: number, symbol: string, code: string) {
  const value = Math.round(amount).toLocaleString("en-US");
  return symbol === "kr" ? `${code} ${value}` : `${symbol}${value}`;
}

export default function KoVisaHubPage() {
  const rows = ROWS.map((row) => {
    const country = getCountry(row.countryCode)!;
    const entry = getSalaryEntry("software-engineer", row.countryCode)!;
    const step = country.exchangeRate > 50 ? 100000 : 100;
    const estimate = roundTo(entry.estimatedSalary * country.exchangeRate, step);
    const margin =
      row.annualThreshold === null ? null : Math.round(((estimate - row.annualThreshold) / row.annualThreshold) * 100);
    const translated = KO_POST_SLUGS.has(row.guideSlug);
    return { ...row, translated, href: translated ? `/ko/blog/${row.guideSlug}` : `/blog/${row.guideSlug}`, ko: ROWS_KO[row.countryCode], name: koCountry(row.countryCode, country.name), country, estimate, margin };
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESCRIPTION,
    inLanguage: "ko",
    datePublished: "2026-12-12",
    dateModified: "2026-12-12",
    author: { "@type": "Person", name: "오찬혁" },
    mainEntityOfPage: PAGE_URL,
  };

  return keepNumbers(
    <main className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-5xl mx-auto">
        <nav className="text-sm text-slate-500 mb-8">
          <Link href="/ko" className="hover:text-slate-300">홈</Link>
          <span className="mx-2">/</span>
          <span className="text-slate-300">비자 연봉 기준</span>
        </nav>

        <header className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 leading-tight">
            개발자 해외 취업 비자 연봉 기준 <span className="text-slate-500">(2026)</span>
          </h1>
          <p className="text-slate-400 mt-4 leading-relaxed">
            흔히 인용되는 숫자가 개발자 비자를 실제로 결정하는 기준이 아닌 경우가 많습니다. 아래 표는 국가별로 경력 소프트웨어 엔지니어에게 실제 적용되는 연봉 기준과, 그 나라 개발자의
            일반적인 연봉을 나란히 보여 줍니다. 각 국가 이름을 누르면 규정·예외·공식 출처를 담은 상세 가이드로 이동합니다.
          </p>
        </header>

        <section className="mb-12 overflow-x-auto">
          {/* 모바일: 표 대신 나라별 카드 (좁은 화면에서 4열 표는 글자가 한 자씩 끊긴다) */}
          <div className="space-y-3 sm:hidden">
            {rows.map((row) => (
              <Link
                key={row.countryCode}
                href={row.href}
                hrefLang={row.translated ? "ko" : "en"}
                className="block rounded-xl border border-dark-border bg-dark-card p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-100">
                      {row.country.flag}&nbsp;{row.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{row.ko.route}</p>
                  </div>
                  {row.margin === null ? (
                    <span className="shrink-0 text-xs text-slate-500">고정 기준 없음</span>
                  ) : (
                    <span
                      className={`shrink-0 text-sm font-bold ${
                        row.margin >= 20 ? "text-emerald-400" : row.margin >= 0 ? "text-amber-400" : "text-red-400"
                      }`}
                    >
                      여유 {row.margin >= 0 ? "+" : ""}
                      {row.margin}%
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{row.ko.requirement}</p>
                <p className="mt-2 text-xs text-slate-500">
                  일반 연봉*{" "}
                  <span className="font-semibold text-slate-200">
                    {formatLocal(row.estimate, row.country.currencySymbol, row.country.currency)}
                  </span>
                </p>
              </Link>
            ))}
          </div>
          <table className="hidden w-full text-sm border-collapse sm:table">
            <thead>
              <tr className="text-left text-slate-400 border-b border-dark-border">
                <th className="py-3 pr-4 font-semibold">국가</th>
                <th className="py-3 pr-4 font-semibold">개발자 연봉 요건</th>
                <th className="py-3 pr-4 font-semibold whitespace-nowrap">일반 연봉*</th>
                <th className="py-3 font-semibold">여유</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.countryCode} className="border-b border-dark-border/60 align-top">
                  <td className="py-4 pr-4">
                    <Link href={row.href} hrefLang={row.translated ? "ko" : "en"} className="text-slate-100 font-semibold hover:text-emerald-400">
                      {row.country.flag} {row.name}
                    </Link>
                    <div className="text-slate-500 text-xs mt-1">{row.ko.route}</div>
                  </td>
                  <td className="py-4 pr-4 text-slate-300">{row.ko.requirement}</td>
                  <td className="py-4 pr-4 text-slate-200 whitespace-nowrap">
                    {formatLocal(row.estimate, row.country.currencySymbol, row.country.currency)}
                  </td>
                  <td className="py-4 whitespace-nowrap">
                    {row.margin === null ? (
                      <span className="text-slate-500">고정 기준 없음</span>
                    ) : (
                      <span
                        className={
                          row.margin >= 20
                            ? "text-emerald-400 font-semibold"
                            : row.margin >= 0
                              ? "text-amber-400 font-semibold"
                              : "text-red-400 font-semibold"
                        }
                      >
                        {row.margin >= 0 ? "+" : ""}
                        {row.margin}%
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-slate-500 text-xs mt-3 leading-relaxed">
            *일반 연봉은 이 사이트의 국가별 소프트웨어 엔지니어 추정치를 비교 도구와 같은 환율로 현지 통화로 바꾼 값입니다. &lsquo;여유&rsquo;는 경력 지원자 기준 연간 요건과 비교한 값입니다(네덜란드는 30세
            이상, 스웨덴은 일반 취업허가, 노르웨이는 학사 수준 직무, 아일랜드는 관련 학위 보유, 싱가포르는 가장 젊은 연령대 기준). 실제 제안은 경력, 도시, 회사에 따라 다릅니다.
          </p>
        </section>

        <section className="mb-12">
          <h2 className="text-xl font-bold text-slate-200 mb-4">나라별로 놓치기 쉬운 함정</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {rows.map((row) => (
              <Link
                key={row.countryCode}
                href={row.href}
                hrefLang={row.translated ? "ko" : "en"}
                className="block bg-dark-card border border-dark-border rounded-xl p-5 hover:border-emerald-500/50 transition-colors"
              >
                <div className="text-slate-100 font-semibold">
                  {row.country.flag} {row.name}
                </div>
                <p className="text-slate-400 text-sm mt-2 leading-relaxed">{row.ko.catch}</p>
                <span className="text-emerald-500 text-xs font-medium mt-3 inline-block">{row.translated ? "상세 가이드 보기 →" : "상세 가이드 보기(영어) →"}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mb-12 text-slate-400 leading-relaxed space-y-4">
          <h2 className="text-xl font-bold text-slate-200">비교해 보면 보이는 것</h2>
          <p>
            중급 소프트웨어 엔지니어라면 영국·네덜란드·독일·아일랜드로 갈 때 연봉 요건이 걸림돌이 되는 경우는 드뭅니다. 일반 연봉이 각국 기준을 넘기 때문입니다. 아슬아슬한 경우는 따로
            있습니다. 웹 개발자, 아일랜드에서 관련 학위가 없는 지원자, 네덜란드에서 30세가 되는 지원자, 싱가포르의 경력직 지원자가 기준에 못 미치는 일이 가장 많습니다.
          </p>
          <p>
            캐나다·일본·스위스·미국에는 하나의 전국 기준 금액이 없습니다. 이 나라들에서는 직무가 어떻게 분류되고 승인되는지가 중요합니다. 캐나다는 직업 코드, 일본은 포인트 표, 스위스는 노동시장
            테스트, 미국은 근무 지역의 임금 레벨이 관건입니다.
          </p>
          <p>
            나라별 개발자 연봉이 궁금하다면{" "}
            <Link href="/ko/salary/software-engineer" className="text-emerald-400 hover:text-emerald-300">
              소프트웨어 엔지니어 연봉 42개국 비교
            </Link>
            를, 세후 실수령액은{" "}
            <Link href="/ko/take-home-pay-calculator" className="text-emerald-400 hover:text-emerald-300">
              실수령액 계산기
            </Link>
            를 확인하세요.
          </p>
        </section>

        <p className="text-slate-600 text-xs">
          2026년 12월 10일 기준입니다. 이민 규정은 자주 바뀌고 보통 1월에 바뀝니다. 지원 전에는 각 가이드에 연결된 공식 출처를 꼭 확인하세요.
        </p>
      </div>
    </main>
  );
}
