import type { Metadata } from "next";
import Link from "next/link";
import { getCountry, getSalaryEntry } from "@/lib/data-loader";
import { ROWS } from "@/data/visa-thresholds";

const PAGE_URL = "https://amipaidfairly.com/visa-salary-thresholds";
const TITLE = "Work Visa Salary Thresholds for Software Engineers (2026)";
const DESCRIPTION =
  "What a software engineer must earn to get a work visa in 16 countries in 2026, from the UK, Germany, France and Spain to the Nordics, Switzerland, Australia, Japan and the US, compared with typical local salaries.";

export const metadata: Metadata = {
  title: `${TITLE} | Am I Paid Fairly?`,
  description: DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
    languages: {
      en: PAGE_URL,
      ko: "https://amipaidfairly.com/ko/visa-salary-thresholds",
      "x-default": PAGE_URL,
    },
  },
  openGraph: {
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
    type: "article",
    images: [
      "/api/og?title=Work%20Visa%20Salary%20Thresholds%202026&subtitle=Software%20engineers%20in%2016%20countries",
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

function roundTo(value: number, step: number) {
  return Math.round(value / step) * step;
}

function formatLocal(amount: number, symbol: string, code: string) {
  const value = Math.round(amount).toLocaleString("en-US");
  // "kr"는 덴마크·스웨덴·노르웨이가 같이 쓰므로 통화 코드로 구분한다
  return symbol === "kr" ? `${code} ${value}` : `${symbol}${value}`;
}

export default function VisaSalaryThresholdsPage() {
  const rows = ROWS.map((row) => {
    const country = getCountry(row.countryCode);
    const entry = getSalaryEntry("software-engineer", row.countryCode);
    if (!country || !entry) {
      throw new Error(`Missing data for ${row.countryCode}`);
    }
    const step = country.exchangeRate > 50 ? 100000 : 100;
    const estimate = roundTo(entry.estimatedSalary * country.exchangeRate, step);
    const margin =
      row.annualThreshold === null
        ? null
        : Math.round(((estimate - row.annualThreshold) / row.annualThreshold) * 100);
    return { ...row, country, estimate, margin };
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESCRIPTION,
    datePublished: "2026-12-10",
    dateModified: "2026-12-10",
    author: { "@type": "Person", name: "Chanhyeok Oh" },
    mainEntityOfPage: PAGE_URL,
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-5xl mx-auto">
        <nav className="text-sm text-slate-500 mb-8">
          <Link href="/" className="hover:text-slate-300 transition-colors">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-300">Visa Salary Thresholds</span>
        </nav>

        <header className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 leading-tight">
            Work Visa Salary Thresholds for Software Engineers
            <span className="text-slate-500"> (2026)</span>
          </h1>
          <p className="text-slate-400 mt-4 leading-relaxed">
            The number most guides quote is often not the one that decides a developer&apos;s
            visa. This table shows the threshold that actually applies to an experienced
            software engineer in each country, next to what a software engineer typically
            earns there. Each row links to a full guide with the rules, the exceptions and
            the official sources.
          </p>
        </header>

        <section className="mb-12 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left text-slate-400 border-b border-dark-border">
                <th className="py-3 pr-4 font-semibold">Country</th>
                <th className="py-3 pr-4 font-semibold">What a software engineer must earn</th>
                <th className="py-3 pr-4 font-semibold whitespace-nowrap">Typical salary*</th>
                <th className="py-3 font-semibold">Headroom</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.countryCode} className="border-b border-dark-border/60 align-top">
                  <td className="py-4 pr-4">
                    <Link
                      href={`/blog/${row.guideSlug}`}
                      className="text-slate-100 font-semibold hover:text-emerald-400 transition-colors"
                    >
                      {row.country.flag} {row.country.name}
                    </Link>
                    <div className="text-slate-500 text-xs mt-1">{row.route}</div>
                  </td>
                  <td className="py-4 pr-4 text-slate-300">{row.requirement}</td>
                  <td className="py-4 pr-4 text-slate-200 whitespace-nowrap">
                    {formatLocal(row.estimate, row.country.currencySymbol, row.country.currency)}
                  </td>
                  <td className="py-4 whitespace-nowrap">
                    {row.margin === null ? (
                      <span className="text-slate-500">No fixed figure</span>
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
            *Typical salary is our model estimate for a software engineer in each country,
            converted at the exchange rate our comparison tool uses. Headroom compares it with
            the annual threshold for an experienced applicant (Netherlands: age 30 and over; Sweden: the ordinary work permit; Norway: a bachelor-level role;
            Ireland: with a relevant degree; Singapore: the youngest band). Real offers vary by
            seniority, city and employer.
          </p>
        </section>

        <section className="mb-12">
          <h2 className="text-xl font-bold text-slate-200 mb-4">The catch in each country</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {rows.map((row) => (
              <Link
                key={row.countryCode}
                href={`/blog/${row.guideSlug}`}
                className="block bg-dark-card border border-dark-border rounded-xl p-5 hover:border-emerald-500/50 transition-colors"
              >
                <div className="text-slate-100 font-semibold">
                  {row.country.flag} {row.country.name}
                </div>
                <p className="text-slate-400 text-sm mt-2 leading-relaxed">{row.catch}</p>
                <span className="text-emerald-500 text-xs font-medium mt-3 inline-block">
                  Read the guide →
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mb-12 text-slate-400 leading-relaxed space-y-4">
          <h2 className="text-xl font-bold text-slate-200">What the comparison shows</h2>
          <p>
            For a mid-level software engineer, the salary rule is rarely what blocks a move to
            the UK, the Netherlands, Germany or Ireland: typical pay clears the threshold in
            each. The tight cases are elsewhere. Web developers, applicants without a relevant
            degree in Ireland, applicants turning 30 in the Netherlands and mid-career
            applicants in Singapore are where offers most often fall short.
          </p>
          <p>
            In Canada, Japan, Switzerland and the US there is no single national figure. What matters
            there is how the role is classified or approved: the occupation code in Canada, the points
            table in Japan, the labour market test in Switzerland and the metro wage level in the US.
          </p>
          <p>
            Want to see how your own pay compares?{" "}
            <Link href="/relocate" className="text-emerald-400 hover:text-emerald-300">
              Try the relocation calculator
            </Link>{" "}
            or{" "}
            <Link
              href="/rankings/software-engineer"
              className="text-emerald-400 hover:text-emerald-300"
            >
              see software engineer pay in 42 countries
            </Link>
            , or check what you would keep after tax with the{" "}
            <Link href="/take-home-pay-calculator" className="text-emerald-400 hover:text-emerald-300">
              take-home pay calculator
            </Link>
            .
          </p>
        </section>

        <p className="text-slate-600 text-xs">
          Last checked December 10, 2026. Immigration rules change often, usually in January;
          confirm with the official source linked in each guide before applying.
        </p>
      </div>
    </main>
  );
}
