import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import ReportCta from "@/components/ReportCta";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getOccupations,
  getOccupation,
  getSalaryEntries,
  getCountries,
  officialSalaryCountryCount,
} from "@/lib/data-loader";
import { KO_OCCUPATIONS, koCountry, koCategory, koOccupation, SITE } from "@/i18n/ko";
import { formatKRW, formatUSD, formatLocal, josa } from "@/i18n/ko-format";
import { isIndexableOccupation, NOINDEX_FOLLOW } from "@/lib/ssg-config";

export function generateStaticParams() {
  return getOccupations()
    .filter((o) => KO_OCCUPATIONS[o.slug])
    .map((o) => ({ occupation: o.slug }));
}

export const revalidate = false;
export const dynamicParams = false;

interface PageParams {
  params: Promise<{ occupation: string }>;
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { occupation: slug } = await params;
  const occ = getOccupation(slug);
  if (!occ) return { title: "페이지를 찾을 수 없습니다" };
  const name = koOccupation(slug, occ.title);
  const entries = getSalaryEntries(slug);
  const kr = entries.find((e) => e.countryCode === "KR");
  const krw = kr ? formatKRW(kr.estimatedSalary * (getCountries().find((c) => c.code === "KR")?.exchangeRate ?? 1335)) : "";
  const title = `${name} 연봉 국가별 비교 (2026) — 42개국 | AIPF`;
  const description = `${name} 연봉을 42개국과 비교합니다.${krw ? ` 한국 추정치 약 ${krw},` : ""} 미국 ${formatUSD(occ.baseUSA)}. 빅맥 가격으로 본 구매력과 국가별 순위까지 한눈에.`;
  const url = `${SITE}/ko/salary/${slug}`;
  const og = `/api/og?${new URLSearchParams({ title: `${name} 연봉 국가별 비교`, subtitle: "42개국 비교 · 2026" })}`;
  return {
    ...(isIndexableOccupation(slug) ? {} : { robots: NOINDEX_FOLLOW }),
    title,
    description,
    openGraph: { title, description, url, type: "website", locale: "ko_KR", siteName: "Am I Paid Fairly?", images: [og] },
    twitter: { card: "summary_large_image", title, description, images: [og] },
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE}/salary/${slug}`,
        ko: url,
        "x-default": `${SITE}/salary/${slug}`,
      },
    },
  };
}

export default async function KoOccupationPage({ params }: PageParams) {
  const { occupation: slug } = await params;
  const occ = getOccupation(slug);
  if (!occ || !KO_OCCUPATIONS[slug]) notFound();

  const name = koOccupation(slug, occ.title);
  const countries = getCountries();
  const byCode = new Map(countries.map((c) => [c.code, c]));
  const entries = getSalaryEntries(slug);
  const rows = entries
    .map((e) => {
      const c = byCode.get(e.countryCode)!;
      return {
        code: e.countryCode,
        slug: c.slug,
        flag: c.flag,
        name: koCountry(e.countryCode, c.name),
        usd: e.estimatedSalary,
        local: e.estimatedSalary * c.exchangeRate,
        symbol: c.currencySymbol,
        ppp: e.pppAdjusted,
      };
    })
    .sort((a, b) => b.usd - a.usd);

  const kr = rows.find((r) => r.code === "KR");
  const krRank = kr ? rows.indexOf(kr) + 1 : null;
  const top = rows[0];
  const bottom = rows[rows.length - 1];
  const med = median(rows.map((r) => r.usd));
  const pppTop = [...rows].sort((a, b) => b.ppp - a.ppp)[0];
  const krPppRank = kr ? [...rows].sort((a, b) => b.ppp - a.ppp).indexOf(kr) + 1 : null;

  const related = getOccupations()
    .filter((o) => o.category === occ.category && o.slug !== slug && KO_OCCUPATIONS[o.slug])
    .slice(0, 12);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: `${SITE}/ko` },
      { "@type": "ListItem", position: 2, name: `${name} 연봉`, item: `${SITE}/ko/salary/${slug}` },
    ],
  };

  return keepNumbers(
    <main className="max-w-4xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-xs text-slate-500 mb-4">
        <Link href="/ko" className="hover:text-slate-300">홈</Link> <span>/</span>{" "}
        <span>{koCategory(occ.category)}</span> <span>/</span> <span className="text-slate-400">{name}</span>
      </nav>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 mb-3">
        {name} 연봉, 42개국 비교 (2026)
      </h1>
      <p className="text-slate-300 leading-relaxed mb-8">
        {kr ? (
          <>
            {name}의 한국 연봉 추정치는 약 <strong className="text-white">{formatKRW(kr.local)}</strong>
            (미화 {formatUSD(kr.usd)})이며, 42개국 중 <strong className="text-white">{krRank}위</strong>입니다.{" "}
          </>
        ) : null}
        가장 높은 나라는 {josa(top.name, "으로", "로")} {formatUSD(top.usd)}, 가장 낮은 나라는 {josa(bottom.name, "으로", "로")}{" "}
        {formatUSD(bottom.usd)}입니다. 42개국 중앙값은 {formatUSD(med)}입니다.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-10">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs text-slate-500 mb-1">한국 추정 연봉</p>
          <p className="text-xl font-bold text-white">{kr ? formatKRW(kr.local) : "-"}</p>
          <p className="text-xs text-slate-500 mt-1">{kr ? `${formatUSD(kr.usd)} · ${krRank}위 / 42` : ""}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs text-slate-500 mb-1">미국 추정 연봉</p>
          <p className="text-xl font-bold text-white">{formatUSD(occ.baseUSA)}</p>
          <p className="text-xs text-slate-500 mt-1">미국 노동통계국(BLS) 중위임금</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs text-slate-500 mb-1">구매력 기준 1위</p>
          <p className="text-xl font-bold text-white">
            {pppTop.flag} {pppTop.name}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            빅맥 환산 {formatUSD(pppTop.ppp)}
            {krPppRank ? ` · 한국 ${krPppRank}위` : ""}
          </p>
        </div>
      </div>

      {kr && (
        <Link
          href={`/ko/take-home-pay-calculator?country=KR#salary=${Math.round(kr.local / 100000) * 100000}`}
          className="block mb-10 rounded-xl border border-emerald-800/60 bg-emerald-950/20 p-4 hover:border-emerald-600 transition-colors"
        >
          <p className="font-semibold text-slate-100">이 연봉이면 실수령액은 얼마일까?</p>
          <p className="text-sm text-slate-400 mt-1">
            {formatKRW(kr.local)} 기준 세후 월급과, 같은 연봉이 다른 나라에선 얼마 남는지 확인해 보세요. →
          </p>
        </Link>
      )}

      <ReportCta locale="ko" job={slug} country="KR" className="mb-10" />

      <h2 className="text-2xl font-bold text-slate-100 mb-3">국가별 {name} 연봉 순위</h2>
      <p className="text-sm text-slate-400 mb-4">
        연봉은 세전 연간 금액의 추정치입니다. &lsquo;빅맥 환산&rsquo;은 각국 빅맥 가격 차이로 보정한 구매력 기준 금액으로, 미국 달러로 표시합니다.
      </p>
      <div className="overflow-x-auto rounded-xl border border-slate-800 mb-10">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400">
            <tr>
              <th className="px-3 py-2 text-left">순위</th>
              <th className="px-3 py-2 text-left">국가</th>
              <th className="px-3 py-2 text-right">연봉(USD)</th>
              <th className="px-3 py-2 text-right hidden sm:table-cell">현지 통화</th>
              <th className="px-3 py-2 text-right">빅맥 환산</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={r.code}
                className={`border-t border-slate-800 ${r.code === "KR" ? "bg-blue-950/40" : ""}`}
              >
                <td className="px-3 py-2 text-slate-500">{i + 1}</td>
                <td className="px-3 py-2 text-slate-200">
                  <Link href={`/salary/${slug}/${r.slug}`} hrefLang="en" className="hover:text-white">
                    <span className="whitespace-nowrap">{r.flag}&nbsp;{r.name}</span>
                  </Link>
                </td>
                <td className="px-3 py-2 text-right text-slate-100 tabular-nums">{formatUSD(r.usd)}</td>
                <td className="px-3 py-2 text-right text-slate-400 tabular-nums hidden sm:table-cell">
                  {r.code === "KR" ? formatKRW(r.local) : formatLocal(r.local, r.symbol)}
                </td>
                <td className="px-3 py-2 text-right text-emerald-400 tabular-nums">{formatUSD(r.ppp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-xl font-bold text-slate-100 mb-3">이 수치는 어떻게 계산했나요?</h2>
      <div className="text-sm text-slate-400 leading-relaxed space-y-3 mb-10">
        <p>
          미국 노동통계국(BLS)의 직업별 중위임금에 나라별 평균임금(시장 환율)과 ILO의 직업군별 임금 비율을 적용해 추정합니다. 간호사, 의사, 교사와 IT 직군은 공식 통계나 검증된 급여 데이터가 있는 나라에서는 그 값에 맞췄습니다. 한국 개발자 수치는 고용보험 기반 급여 데이터(잡플래닛)에 맞췄습니다.
        </p>
        <p>
          {officialSalaryCountryCount(occ.slug) > 0
            ? `이 직업은 미국 말고도 ${officialSalaryCountryCount(occ.slug)}개국에서 발표된 직업별 보수를 쓰고, 나머지 나라는 모델 추정치입니다.`
            : "이 직업은 미국만 직업별 통계를 그대로 쓰고, 다른 나라는 모두 모델 추정치입니다."}
          {occ.blsMatch === "broad" && occ.socTitle
            ? ` 미국 통계에 이 직업이 따로 없어서 가장 가까운 직업군(${occ.socTitle})의 중위임금을 썼습니다. 같은 직업군으로 묶인 직업끼리는 숫자가 같아요.`
            : ""}
          {occ.blsMatch === "none" ? " 미국 노동통계국이 이 직업의 임금을 발표하지 않아서 미국 수치도 자체 추정치입니다." : ""}
        </p>
        <p>
          빅맥 환산 금액은 미국과 현지의 빅맥 가격 비율로 연봉을 보정한 값입니다. 세계은행의 구매력평가(PPP)가 아니라 이해하기 쉬운 근사치이며, 주거비나 세금은 반영하지 않습니다.
          실제 연봉은 회사 규모, 경력, 지역에 따라 크게 달라집니다.
        </p>
        <p>
          더 자세한 경력별 연봉, 시급·월급 환산, 국가별 상세 페이지는{" "}
          <Link href={`/salary/${slug}`} hrefLang="en" className="text-blue-400 hover:text-blue-300 underline">
            영어판 {name} 페이지
          </Link>
          에서 볼 수 있습니다.
        </p>
      </div>

      {related.length > 0 && (
        <>
          <h2 className="text-xl font-bold text-slate-100 mb-3">{koCategory(occ.category)} 분야 다른 직업</h2>
          <div className="flex flex-wrap gap-2">
            {related.map((o) => (
              <Link
                key={o.slug}
                href={`/ko/salary/${o.slug}`}
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-300 hover:text-white hover:border-slate-600"
              >
                {KO_OCCUPATIONS[o.slug]}
              </Link>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
