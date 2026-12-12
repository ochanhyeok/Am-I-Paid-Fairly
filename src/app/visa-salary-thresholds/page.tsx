import type { Metadata } from "next";
import Link from "next/link";
import { getCountry, getSalaryEntry } from "@/lib/data-loader";

const PAGE_URL = "https://amipaidfairly.com/visa-salary-thresholds";
const TITLE = "Work Visa Salary Thresholds for Software Engineers (2026)";
const DESCRIPTION =
  "What a software engineer must earn to get a work visa in 16 countries in 2026, from the UK, Germany, France and Spain to the Nordics, Switzerland, Australia, Japan and the US, compared with typical local salaries.";

export const metadata: Metadata = {
  title: `${TITLE} | Am I Paid Fairly?`,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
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

interface VisaRow {
  countryCode: string;
  route: string;
  /** What a typical experienced software engineer must be paid, in words. */
  requirement: string;
  /** Annual threshold in local currency used for the comparison, or null when there is no fixed figure. */
  annualThreshold: number | null;
  /** The twist most guides miss. */
  catch: string;
  guideSlug: string;
}

const ROWS: VisaRow[] = [
  {
    countryCode: "GB",
    route: "Skilled Worker visa",
    requirement: "£54,700 a year (SOC 2134 going rate); £40,000 for new entrants",
    annualThreshold: 54700,
    catch: "The headline £41,700 does not apply to developers. The going rate is higher, and the higher figure wins.",
    guideSlug: "uk-skilled-worker-visa-software-engineer-2026",
  },
  {
    countryCode: "NL",
    route: "Highly skilled migrant (kennismigrant)",
    requirement: "€5,942 a month from age 30; €4,357 under 30 (excl. 8% holiday pay)",
    annualThreshold: 5942 * 12,
    catch: "The threshold jumps about €19,000 a year at 30, so the same offer can pass at 29 and fail at 30.",
    guideSlug: "netherlands-highly-skilled-migrant-software-engineer-2026",
  },
  {
    countryCode: "DE",
    route: "EU Blue Card",
    requirement: "€45,934 a year for IT specialists (€48,109 in 2027)",
    annualThreshold: 45934,
    catch: "Most guides quote €50,700. IT roles use the reduced threshold, and permanent residence can follow in 21 months.",
    guideSlug: "germany-eu-blue-card-software-engineer-2026",
  },
  {
    countryCode: "IE",
    route: "Critical Skills Employment Permit",
    requirement: "€40,904 a year with a relevant degree; €68,911 without one",
    annualThreshold: 40904,
    catch: "Without a relevant degree the bar is about €28,000 higher. Stamp 4 after 21 months.",
    guideSlug: "ireland-critical-skills-employment-permit-software-engineer-2026",
  },
  {
    countryCode: "AU",
    route: "Skills in Demand (subclass 482)",
    requirement: "A$79,423 a year (Core Skills); A$146,576 for the faster Specialist Skills stream",
    annualThreshold: 79423,
    catch: "Almost every developer offer clears the Core line. The fast Specialist lane needs A$146,576, just above a typical engineer's pay.",
    guideSlug: "australia-skills-in-demand-visa-software-engineer-2026",
  },
  {
    countryCode: "DK",
    route: "Pay Limit Scheme",
    requirement: "DKK 552,000 a year; DKK 446,000 under the stricter Supplementary scheme",
    annualThreshold: 552000,
    catch: "The line rises every January 1, by DKK 38,000 in 2026. Web developers miss the main line and need the stricter supplementary route.",
    guideSlug: "denmark-pay-limit-scheme-software-engineer-2026",
  },
  {
    countryCode: "SE",
    route: "Work permit / EU Blue Card",
    requirement: "SEK 34,470 a month (90% of the median); SEK 53,625 a month for an EU Blue Card",
    annualThreshold: 34470 * 12,
    catch: "The ordinary floor is easy, but the Blue Card line sits almost exactly at a typical developer's salary.",
    guideSlug: "sweden-work-permit-salary-requirement-software-engineer-2026",
  },
  {
    countryCode: "NO",
    route: "Skilled worker permit",
    requirement: "NOK 545,400 a year for jobs requiring a bachelor's; NOK 624,700 for a master's",
    annualThreshold: 545400,
    catch: "The floor follows what the job requires, not the applicant's degree. Typical developer pay clears both easily.",
    guideSlug: "norway-skilled-worker-salary-requirement-software-engineer-2026",
  },
  {
    countryCode: "FI",
    route: "Specialist permit / EU Blue Card",
    requirement: "€3,937 a month for either route; €1,600 for an ordinary work-based permit",
    annualThreshold: 3937 * 12,
    catch: "Missing the line by even a little sends the application to the slower ordinary route, where labour market testing can apply.",
    guideSlug: "finland-specialist-permit-eu-blue-card-software-engineer-2026",
  },
  {
    countryCode: "FR",
    route: "EU Blue Card / Talent – skilled employee",
    requirement: "€59,373 a year for the Blue Card; €39,582 for the Talent – skilled employee card",
    annualThreshold: 59373,
    catch: "Most French developers earn between the two lines, so the national Talent card is the usual route. Our French estimate runs high.",
    guideSlug: "france-talent-passport-eu-blue-card-salary-software-engineer-2026",
  },
  {
    countryCode: "ES",
    route: "EU Blue Card / highly qualified permit",
    requirement: "€41,356 a year (1.4× the average wage); €33,085 on the reduced Blue Card track",
    annualThreshold: 41356,
    catch: "The reduced €33,085 line exists only on the Blue Card, not on Spain's national highly qualified permit.",
    guideSlug: "spain-eu-blue-card-highly-qualified-salary-software-engineer-2026",
  },
  {
    countryCode: "SG",
    route: "Employment Pass",
    requirement: "S$5,600 a month at the youngest age, rising to S$10,700 at 45+ (S$6,000 to S$11,500 from 2027)",
    annualThreshold: 5600 * 12,
    catch: "The advertised minimum is for applicants around 23. Mid-career applicants face nearly double, then COMPASS points.",
    guideSlug: "singapore-employment-pass-software-engineer-2026",
  },
  {
    countryCode: "CA",
    route: "Global Talent Stream and Express Entry",
    requirement: "Prevailing wage for the role and region (national median C$56.49 an hour in Job Bank's 2025 data)",
    annualThreshold: null,
    catch: "Express Entry job-offer points now follow the occupation code: 70 for software engineers, 50 for web developers, 100 for IT managers.",
    guideSlug: "canada-work-visa-software-engineer-2026",
  },
  {
    countryCode: "CH",
    route: "B / L permit (non-EU quota)",
    requirement: "No fixed floor: pay customary for the job and canton, within a quota of 8,500 permits a year",
    annualThreshold: null,
    catch: "The real filter is the labour market test: the employer must show no Swiss or EU candidate was available.",
    guideSlug: "switzerland-work-permit-quota-software-engineer-2026",
  },
  {
    countryCode: "JP",
    route: "Engineer/Specialist in Humanities",
    requirement: "No fixed floor: at least what a Japanese national earns in the same role",
    annualThreshold: null,
    catch: "Salary still decides the fast track: Highly Skilled Professional points or J-Skip (¥20M) can bring permanent residence in 1 to 3 years.",
    guideSlug: "japan-work-visa-software-engineer-2026",
  },
  {
    countryCode: "US",
    route: "H-1B",
    requirement: "At least the Level I prevailing wage for the metro; higher levels get more lottery entries",
    annualThreshold: null,
    catch: "The lottery is weighted by wage level since 2026: Level IV gets four entries, Level I one.",
    guideSlug: "us-h1b-weighted-lottery-software-engineer-2026",
  },
];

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
