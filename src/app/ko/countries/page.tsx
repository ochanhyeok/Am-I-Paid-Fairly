import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import { getCountries, getSalaryEntry, getBigMacEntry } from "@/lib/data-loader";
import { koCountry, SITE } from "@/i18n/ko";
import { formatUSD } from "@/i18n/ko-format";

const title = "국가별 평균 연봉 비교 — 42개국 평균임금·개발자 연봉 | AIPF";
const description =
  "42개국의 평균임금, 1인당 GDP, 소프트웨어 엔지니어 연봉 추정치, 빅맥 가격을 한 표로 비교합니다.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: `${SITE}/ko/countries`, siteName: "Am I Paid Fairly?", locale: "ko_KR", type: "website" },
  alternates: {
    canonical: `${SITE}/ko/countries`,
    languages: { en: `${SITE}/countries`, ko: `${SITE}/ko/countries`, "x-default": `${SITE}/countries` },
  },
};

export default function KoCountriesPage() {
  const rows = getCountries()
    .map((c) => ({
      c,
      name: koCountry(c.code, c.name),
      swe: getSalaryEntry("software-engineer", c.code)?.estimatedSalary ?? 0,
      bigmac: getBigMacEntry(c.code)?.dollarPrice ?? null,
    }))
    .sort((a, b) => b.c.oecdAvgWage - a.c.oecdAvgWage);
  const kr = getCountries().find((c) => c.code === "KR");

  return keepNumbers(
    <main className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 mb-3">국가별 평균 연봉 비교 (42개국)</h1>
      <p className="text-slate-300 leading-relaxed mb-8">
        평균임금이 높은 순서로 정렬했습니다.{" "}
        {kr ? <>한국의 평균임금은 {formatUSD(kr.oecdAvgWage)}입니다. </> : null}
        현지 통화로 발표된 최신 평균임금을 2026년 10~12월 평균 환율로 바꾼 금액이라, OECD 홈페이지에 나오는 구매력평가(PPP) 달러와는 다릅니다.
        개발자 연봉은 이 사이트의 소프트웨어 엔지니어 추정치이며, 빅맥 가격은 구매력 계산에 쓰는 미국 달러 환산 가격입니다.
      </p>
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400">
            <tr>
              <th className="px-3 py-2 text-left">국가</th>
              <th className="px-3 py-2 text-right">평균임금</th>
              <th className="px-3 py-2 text-right hidden sm:table-cell">1인당 GDP</th>
              <th className="px-3 py-2 text-right">개발자 연봉</th>
              <th className="px-3 py-2 text-right hidden sm:table-cell">빅맥 가격</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ c, name, swe, bigmac }) => (
              <tr key={c.code} className={`border-t border-slate-800 ${c.code === "KR" ? "bg-blue-950/40" : ""}`}>
                <td className="px-3 py-2 text-slate-200">
                  <span className="whitespace-nowrap">{c.flag}&nbsp;{name}</span> <span className="text-slate-600 text-xs">{c.currency}</span>
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-slate-100">{formatUSD(c.oecdAvgWage)}</td>
                <td className="px-3 py-2 text-right tabular-nums text-slate-400 hidden sm:table-cell">{formatUSD(c.gdpPerCapita)}</td>
                <td className="px-3 py-2 text-right tabular-nums">
                  <Link href="/ko/salary/software-engineer" className="text-emerald-400 hover:text-emerald-300">
                    {formatUSD(swe)}
                  </Link>
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-slate-400 hidden sm:table-cell">
                  {bigmac ? `$${bigmac.toFixed(2)}` : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 mt-4">
        출처: OECD 평균임금(인도·브라질은 ILO, 중국·싱가포르는 각국 통계), 세계은행 1인당 GDP, 이코노미스트 빅맥 지수. 연봉은 Am I Paid Fairly 추정치입니다.
      </p>
    </main>
  );
}
