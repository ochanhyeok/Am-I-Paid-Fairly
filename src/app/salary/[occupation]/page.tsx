import { Metadata } from "next";
import ReportCta from "@/components/ReportCta";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getOccupations,
  getOccupation,
  getCountries,
  getSalaryEntries,
  getCountry,
  getOccupationDetails,
  officialSalaryCountryCount,
} from "@/lib/data-loader";
import QuickCompareForm from "@/components/QuickCompareForm";
import { formatCurrency, formatNumber, toMonthly, toHourly, formatHourly } from "@/lib/format";
import { calculateBigMacCount, calculatePercentileDistribution } from "@/lib/salary-calculator";
import SalaryPeriodToggle from "@/components/SalaryPeriodToggle";
import PercentileDistributionBar from "@/components/PercentileDistributionBar";
import CountrySalaryTable from "@/components/CountrySalaryTable";
import { blogPosts } from "@/data/blog-posts";
import type { SalaryEntry } from "@/types";
import { KO_OCCUPATIONS } from "@/i18n/ko";
import { isIndexableOccupation, NOINDEX_FOLLOW } from "@/lib/ssg-config";

// ---------- SSG ----------
export function generateStaticParams() {
  const occupations = getOccupations();
  return occupations.map((o) => ({ occupation: o.slug }));
}

export const revalidate = false;
// 모든 경로를 빌드 시 생성하므로, 목록에 없는 주소는 렌더링 전에 진짜 404를 반환한다.
export const dynamicParams = false;

// ---------- Dynamic SEO meta ----------
interface PageParams {
  params: Promise<{ occupation: string }>;
}

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { occupation: slug } = await params;
  const occupation = getOccupation(slug);
  if (!occupation) {
    return { title: "Not Found | Am I Paid Fairly?" };
  }

  // 메타 설명에 실제 연봉 숫자 포함 (SERP CTR 향상)
  const entries = getSalaryEntries(slug);
  const salaries = entries.map((e) => e.estimatedSalary).sort((a, b) => a - b);
  const lowestSalary = salaries.length > 0 ? salaries[0] : 0;
  const highestSalary = salaries.length > 0 ? salaries[salaries.length - 1] : 0;

  const title = `${occupation.title} Salary Worldwide | AIPF`;
  const description = `${occupation.title} salaries range from $${Math.round(lowestSalary / 1000).toLocaleString("en-US")}k to $${Math.round(highestSalary / 1000).toLocaleString("en-US")}k across ${entries.length} countries. US average: ${formatCurrency(occupation.baseUSA)}. Compare globally with PPP and Big Mac Index.`;

  const ogParams = new URLSearchParams();
  ogParams.set("title", `${occupation.title} Salary Worldwide (2026)`);
  ogParams.set("subtitle", `Compare across 42 countries`);
  const ogImage = `/api/og?${ogParams.toString()}`;

  return {
    ...(isIndexableOccupation(occupation.slug) ? {} : { robots: NOINDEX_FOLLOW }),
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: `https://amipaidfairly.com/salary/${occupation.slug}`,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    alternates: {
      canonical: `https://amipaidfairly.com/salary/${occupation.slug}`,
      ...(KO_OCCUPATIONS[occupation.slug]
        ? {
            languages: {
              en: `https://amipaidfairly.com/salary/${occupation.slug}`,
              ko: `https://amipaidfairly.com/ko/salary/${occupation.slug}`,
              "x-default": `https://amipaidfairly.com/salary/${occupation.slug}`,
            },
          }
        : {}),
    },
    other: {
      "tldr": `${occupation.title} salary worldwide: $${Math.round(lowestSalary / 1000)}k–$${Math.round(highestSalary / 1000)}k across ${entries.length} countries. US average: ${formatCurrency(occupation.baseUSA)}.`,
    },
  };
}

// ---------- 국가별 행 데이터 빌드 ----------
interface CountryRow {
  code: string;
  slug: string;
  name: string;
  flag: string;
  estimatedSalary: number;
  pppAdjusted: number;
  bigMacCount: number;
}

function buildCountryRows(occupationSlug: string): CountryRow[] {
  const entries: SalaryEntry[] = getSalaryEntries(occupationSlug);

  const rows: CountryRow[] = entries
    .map((entry) => {
      const country = getCountry(entry.countryCode);
      if (!country) return null;

      const bigMacCount = calculateBigMacCount(
        entry.countryCode,
        entry.estimatedSalary
      );

      return {
        code: country.code,
        slug: country.slug,
        name: country.name,
        flag: country.flag,
        estimatedSalary: entry.estimatedSalary,
        pppAdjusted: entry.pppAdjusted,
        bigMacCount,
      };
    })
    .filter((row): row is CountryRow => row !== null);

  // 연봉 높은 순 정렬
  rows.sort((a, b) => b.estimatedSalary - a.estimatedSalary);
  return rows;
}

// ---------- FAQ: 이 페이지 데이터로 답할 수 있는 것만 (출처 없는 수치는 넣지 않는다) ----------
function buildFaqJsonLd(occupationTitle: string, rows: CountryRow[]) {
  const top = rows[0];
  const bottom = rows[rows.length - 1];
  const average = rows.length > 0 ? Math.round(rows.reduce((sum, r) => sum + r.estimatedSalary, 0) / rows.length) : 0;
  const byPurchasingPower = [...rows].sort((a, b) => b.pppAdjusted - a.pppAdjusted)[0];

  const faqs = rows.length === 0 ? [] : [
    {
      question: `Which country pays ${occupationTitle}s the most?`,
      answer: `${top.name}, at an estimated ${formatCurrency(top.estimatedSalary)} a year. ${bottom.name} is lowest of the ${rows.length} countries we cover, at ${formatCurrency(bottom.estimatedSalary)}.`,
    },
    {
      question: `Where does a ${occupationTitle} salary buy the most?`,
      answer: `By Big Mac prices, ${byPurchasingPower.name}: the estimated salary is worth about ${formatCurrency(byPurchasingPower.pppAdjusted)} at US Big Mac prices. This compares the price of one product, so it doesn't capture rent, healthcare or tax.`,
    },
    {
      question: `What is the average ${occupationTitle} salary across these countries?`,
      answer: `The simple average of our ${rows.length} country estimates is ${formatCurrency(average)}. Each country counts once regardless of how many people work there, so this isn't the average pay of all ${occupationTitle}s in the world.`,
    },
    {
      question: `How are these salary estimates calculated?`,
      answer: `We start from the US median published by the Bureau of Labor Statistics, scale it by each country's average wage at market exchange rates and by how much that occupation group earns there according to ILO data. Nurses, doctors, teachers and tech jobs are set to national statistics where they exist. They are model estimates, not survey results for each country.`,
    },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

// ---------- Page component ----------
export default async function OccupationSalaryPage({
  params,
}: PageParams) {
  const { occupation: slug } = await params;
  const occupation = getOccupation(slug);
  if (!occupation) {
    notFound();
  }

  const rows = buildCountryRows(occupation.slug);
  const allCountries = getCountries().map((c) => ({
    code: c.code,
    name: c.name,
    slug: c.slug,
    flag: c.flag,
    currency: c.currency,
  }));

  const totalCountries = rows.length;
  const globalAvg =
    totalCountries > 0
      ? Math.round(
          rows.reduce((sum, r) => sum + r.estimatedSalary, 0) / totalCountries
        )
      : 0;

  const faqJsonLd = buildFaqJsonLd(occupation.title, rows);

  // 경력 레벨 + 전문분야 데이터
  const occupationDetails = getOccupationDetails(occupation.slug);

  const percentileDist = calculatePercentileDistribution(occupation.slug);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 px-4 py-10">
      {/* 구조화 데이터 */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://amipaidfairly.com" },
              { "@type": "ListItem", position: 2, name: occupation.title, item: `https://amipaidfairly.com/salary/${slug}` },
            ],
          }),
        }}
      />

      <div className="max-w-3xl mx-auto flex flex-col gap-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-slate-500">
          <Link href="/" className="hover:text-slate-300 transition-colors">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-300">{occupation.title}</span>
        </nav>

        {/* Header */}
        <header className="text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-50 leading-tight">
            {occupation.title} Salary Worldwide{" "}
            <span className="text-slate-500">(2026)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">Data last updated: December 2026</p>
          <p className="text-slate-500 text-sm mt-2">
            Estimated based on OECD &amp; BLS data
          </p>
          {rows.length >= 2 && (
            <p className="text-slate-300 text-sm mt-2 max-w-xl mx-auto">
              The median {occupation.title} earns {formatCurrency(occupation.baseUSA)} in the United States, with salaries ranging from {formatCurrency(rows[rows.length - 1].estimatedSalary)} to {formatCurrency(rows[0].estimatedSalary)} across {totalCountries} countries.
            </p>
          )}
        </header>

        {/* Quick Compare Form */}
        <QuickCompareForm
          occupationSlug={occupation.slug}
          occupationTitle={occupation.title}
          countries={allCountries}
        />

        <Link
          href="/take-home-pay-calculator"
          className="block rounded-xl border border-emerald-800/60 bg-emerald-950/20 px-4 py-3 text-sm text-slate-300 hover:border-emerald-600 transition-colors"
        >
          <span className="font-semibold text-slate-100">Gross isn&apos;t what you keep.</span> See take-home pay after tax in 7 countries →
        </Link>

        <ReportCta locale="en" job={occupation.slug} />

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="bg-dark-card rounded-2xl p-4 border border-dark-border text-center">
            <p className="text-slate-500 text-xs mb-1">US median (BLS)</p>
            <SalaryPeriodToggle
              yearly={formatCurrency(occupation.baseUSA)}
              monthly={formatCurrency(toMonthly(occupation.baseUSA))}
              hourly={formatHourly(toHourly(occupation.baseUSA))}
            />
          </div>
          <div className="order-last col-span-2 sm:order-none sm:col-span-1 bg-dark-card rounded-2xl p-4 border border-dark-border text-center">
            <p className="text-slate-500 text-xs mb-1">Countries</p>
            <p className="text-xl md:text-2xl font-bold text-emerald-400">
              {totalCountries}
            </p>
          </div>
          <div className="bg-dark-card rounded-2xl p-4 border border-dark-border text-center">
            <p className="text-slate-500 text-xs mb-1">Average of {totalCountries} countries</p>
            <SalaryPeriodToggle
              yearly={formatCurrency(globalAvg)}
              monthly={formatCurrency(toMonthly(globalAvg))}
              hourly={formatHourly(toHourly(globalAvg))}
            />
          </div>
        </div>

        {/* 나라별 추정치 분포 */}
        {percentileDist && (
          <section className="bg-dark-card border border-dark-border rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Spread of Country Estimates
            </h2>
            <p className="text-slate-500 text-xs mb-4">
              How the {totalCountries} country estimates are spread, from the 10th to the 90th percentile. This is not the pay range of individual people.
            </p>
            <PercentileDistributionBar
              percentile10={percentileDist.percentile10}
              percentile25={percentileDist.percentile25}
              median={percentileDist.median}
              percentile75={percentileDist.percentile75}
              percentile90={percentileDist.percentile90}
            />
          </section>
        )}



        {/* About this occupation */}
        {occupationDetails && (
          <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
              About {occupation.title}
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              {occupationDetails.description}
            </p>
            <p className="text-slate-500 text-xs mt-2">
              Typical education: {occupationDetails.typicalEducation}
            </p>
          </div>
        )}

        {/* Country comparison table with PPP toggle */}
        <CountrySalaryTable
          rows={rows.map((row) => ({
            ...row,
            formattedSalary: formatCurrency(row.estimatedSalary),
            formattedPPP: formatCurrency(row.pppAdjusted),
            formattedBigMac: formatNumber(row.bigMacCount),
          }))}
          occupationSlug={occupation.slug}
        />

        {/* Compare Countries Section */}
        <section>
          <h2 className="text-slate-200 font-bold text-lg mb-4">
            Compare Countries
          </h2>
          <p className="text-slate-500 text-sm mb-4">
            See how {occupation.title} salaries compare between countries
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { pair: "united-states-vs-south-korea", label: "US vs South Korea" },
              { pair: "united-states-vs-japan", label: "US vs Japan" },
              { pair: "united-states-vs-germany", label: "US vs Germany" },
              { pair: "united-states-vs-united-kingdom", label: "US vs UK" },
              { pair: "south-korea-vs-japan", label: "Korea vs Japan" },
              { pair: "united-kingdom-vs-germany", label: "UK vs Germany" },
              { pair: "australia-vs-canada", label: "Australia vs Canada" },
              { pair: "india-vs-china", label: "India vs China" },
            ].map(({ pair, label }) => (
              <Link
                key={pair}
                href={`/compare/${occupation.slug}/${pair}`}
                className="text-sm bg-dark-card hover:bg-slate-800/50 border border-dark-border hover:border-slate-600 text-slate-300 hover:text-emerald-400 transition-colors px-4 py-2 rounded-lg"
              >
                {label}
              </Link>
            ))}
          </div>
          <div className="mt-4">
            <Link
              href={`/rankings/${occupation.slug}`}
              className="text-emerald-400 hover:text-emerald-300 transition-colors text-sm inline-flex items-center gap-1"
            >
              See full global rankings
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          </div>
        </section>

        {/* Narrative Content — SEO 본문 텍스트 */}
        <article className="flex flex-col gap-6">
          <section>
            <h2 className="text-slate-200 font-bold text-lg mb-3">
              {occupation.title} Salary Overview: A Global Perspective
            </h2>
            <div className="text-slate-400 text-sm leading-relaxed space-y-3">
              <p>
                The average {occupation.title} salary varies widely from country to
                country. In the United States, {occupation.title}s earn an
                estimated{" "}
                <strong className="text-slate-200">
                  {formatCurrency(occupation.baseUSA)} USD
                </strong>{" "}
                per year, which serves as our baseline for international
                comparisons. The simple
                average of our {totalCountries} country estimates is{" "}
                <strong className="text-slate-200">
                  {formatCurrency(globalAvg)} USD
                </strong>
                .
              </p>
              <p>
                {rows.length >= 2 && (
                  <>
                    The highest-paying country for {occupation.title}s is{" "}
                    <strong className="text-slate-200">{rows[0].name}</strong> at{" "}
                    {formatCurrency(rows[0].estimatedSalary)} USD per year,
                    while the lowest among tracked countries is{" "}
                    <strong className="text-slate-200">
                      {rows[rows.length - 1].name}
                    </strong>{" "}
                    at {formatCurrency(rows[rows.length - 1].estimatedSalary)}{" "}
                    USD. This{" "}
                    {rows[0].estimatedSalary > 0 && rows[rows.length - 1].estimatedSalary > 0
                      ? `${Math.round(rows[0].estimatedSalary / rows[rows.length - 1].estimatedSalary)}x`
                      : "significant"}{" "}
                    difference reflects the vast disparities in economic
                    development, labor market conditions, and industry demand
                    across different regions.
                  </>
                )}
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-slate-200 font-bold text-lg mb-3">
              Understanding Salary Differences
            </h2>
            <div className="text-slate-400 text-sm leading-relaxed space-y-3">
              <p>
                Nominal salary figures only tell part of the story. A higher
                salary in one country doesn&apos;t necessarily mean a better
                standard of living. That&apos;s why we include Purchasing Power
                adjusted salaries and the Big Mac Index in our
                comparisons. Purchasing power adjustments account for differences in the cost
                of goods and services between countries, giving you a more
                accurate picture of what your salary can actually buy.
              </p>
              <p>
                For example, a {occupation.title} earning{" "}
                {rows.length > 0 && formatCurrency(rows[0].estimatedSalary)} in{" "}
                {rows.length > 0 && rows[0].name} might have{" "}
                {rows.length > 0 &&
                rows[0].pppAdjusted < rows[0].estimatedSalary
                  ? "less purchasing power than the nominal figure suggests due to a higher cost of living"
                  : "more purchasing power than expected due to a lower cost of living"}
                . The Big Mac Index, developed by The Economist, offers an
                intuitive way to compare purchasing power using the price of a
                McDonald&apos;s Big Mac as a universal benchmark.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-slate-200 font-bold text-lg mb-3">
              Methodology and Data Sources
            </h2>
            <div className="text-slate-400 text-sm leading-relaxed space-y-3">
              <p>
                Our salary estimates are calculated using data from the U.S.
                Bureau of Labor Statistics (BLS) as a baseline, adjusted per country using average wages at market exchange rates and ILO data on how much each occupation group earns relative to the national average. Nurses, doctors, teachers and tech jobs follow national statistics where they are published.
              </p>
              <p>
                {officialSalaryCountryCount(occupation.slug) > 0
                  ? `For ${occupation.title}s, ${officialSalaryCountryCount(occupation.slug)} countries besides the US use published pay data for this job. The rest are model estimates.`
                  : `Only the US figure for ${occupation.title}s comes from a national statistic for this job. Every other country is a model estimate.`}
                {occupation.blsMatch === "broad" && occupation.socTitle
                  ? ` The BLS has no separate title for this job, so the US figure is the median for its closest group, "${occupation.socTitle}". Jobs in the same group show the same number.`
                  : ""}
                {occupation.blsMatch === "none"
                  ? " The BLS does not publish pay for this job, so the US figure is our own older estimate."
                  : ""}
              </p>
              <p>
                These figures should be used as approximate benchmarks rather
                than precise predictions. Actual salaries can vary significantly
                based on years of experience, education level, specific employer,
                city or region within a country, and current market conditions.
                For the most accurate salary information, we recommend combining
                these estimates with local job market data and salary surveys.
              </p>
            </div>
          </section>
        </article>

        {/* CTA */}
        <div className="text-center py-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-8 rounded-full text-sm transition-colors"
          >
            Compare your own salary
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Related Articles */}
        {(() => {
          const relatedPosts = blogPosts
            .filter(
              (post) =>
                post.occupationSlug === occupation.slug ||
                post.keywords.some((kw) =>
                  kw.toLowerCase().includes(occupation.title.toLowerCase())
                )
            )
            .slice(0, 3);
          return relatedPosts.length > 0 ? (
            <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                Related Articles
              </h3>
              <div className="flex flex-col gap-3">
                {relatedPosts.map((post) => (
                  <Link key={post.slug} href={`/blog/${post.slug}`} className="group">
                    <p className="text-slate-300 text-sm font-medium group-hover:text-emerald-400 transition-colors">
                      {post.title}
                    </p>
                    <p className="text-slate-500 text-xs mt-1">{post.readTime} min read · {post.category}</p>
                  </Link>
                ))}
              </div>
            </div>
          ) : null;
        })()}

        {/* FAQ Section */}
        <section>
          <h3 className="text-slate-200 font-bold text-lg mb-4">
            Frequently Asked Questions
          </h3>
          <div className="flex flex-col gap-3">
            {faqJsonLd.mainEntity.map(
              (item: { name: string; acceptedAnswer: { text: string } }, i: number) => (
                <details
                  key={i}
                  className="group bg-dark-card rounded-xl border border-dark-border overflow-hidden"
                >
                  <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-slate-200 flex items-center justify-between hover:bg-slate-800/50 transition-colors">
                    <span>{item.name}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="shrink-0 ml-2 text-slate-500 transition-transform group-open:rotate-180"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </summary>
                  <div className="px-5 pb-4 text-sm text-slate-400 leading-relaxed">
                    {item.acceptedAnswer.text}
                  </div>
                </details>
              )
            )}
          </div>
        </section>

        {/* Data source disclaimer */}
        <footer className="border-t border-dark-border pt-6 pb-8">
          <p className="text-slate-600 text-xs text-center leading-relaxed">
            All salary figures are estimates derived from publicly available
            data. Actual salaries vary by experience, company, location, and
            other factors.{" "}
            <span className="block mt-1">
              Sources:{" "}
              <a
                href="https://www.bls.gov/oes/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-slate-400 transition-colors"
              >
                U.S. Bureau of Labor Statistics (BLS)
              </a>
              {" "}&middot;{" "}
              <a
                href="https://stats.oecd.org"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-slate-400 transition-colors"
              >
                OECD Average Wages
              </a>
              {" "}&middot;{" "}
              <a
                href="https://data.worldbank.org"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-slate-400 transition-colors"
              >
                World Bank
              </a>
              {" "}&middot;{" "}
              <a
                href="https://github.com/TheEconomist/big-mac-data"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-slate-400 transition-colors"
              >
                The Economist Big Mac Index
              </a>
            </span>
          </p>
        </footer>
      </div>
    </main>
  );
}
