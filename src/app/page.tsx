import type { Metadata } from "next";
import Link from "next/link";
import SalaryForm from "@/components/SalaryForm";
import ReportCta from "@/components/ReportCta";
import RecentSearches from "@/components/RecentSearches";
import { getOccupations, getCountries } from "@/lib/data-loader";

// JSON-LD 구조화 데이터
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Am I Paid Fairly?",
  url: "https://amipaidfairly.com",
  description:
    "Free global salary comparison platform covering 42 countries and 175+ occupations.",
  logo: "https://amipaidfairly.com/icon-512.png",
  sameAs: [] as string[],
};

const webSiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: "https://amipaidfairly.com",
  name: "Am I Paid Fairly?",
  potentialAction: {
    "@type": "SearchAction",
    target: "https://amipaidfairly.com/browse?q={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Am I Paid Fairly?",
  url: "https://amipaidfairly.com",
  description:
    "Compare your salary with the same job in 42 countries. See how many countries you out-earn, a world salary map, and Big Mac purchasing power.",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How does Am I Paid Fairly work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Enter your job title, country, and annual salary. We instantly count how many countries your salary beats by comparing it with estimated wages for the same occupation in 42 countries, using data from the U.S. Bureau of Labor Statistics (BLS) and OECD.",
      },
    },
    {
      "@type": "Question",
      name: "Where does the salary data come from?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "We use publicly available data from the U.S. Bureau of Labor Statistics (BLS) for pay by occupation, OECD average wages converted at market exchange rates, ILO data on pay by occupation group, and national statistics for nurses, doctors, teachers and software developers where they exist. Purchasing power uses Big Mac prices from The Economist.",
      },
    },
    {
      "@type": "Question",
      name: "How accurate are the salary estimates?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "All figures are estimates based on publicly available data. Actual salaries vary significantly by experience level, company size, specific location, industry sector, and other factors. Use the data as a general reference point, not as a guarantee of compensation.",
      },
    },
    {
      "@type": "Question",
      name: "What is PPP-adjusted salary?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "PPP (Purchasing Power Parity) adjusted salary reflects what your salary can actually buy in a given country. A $50,000 salary in the U.S. buys a different standard of living than $50,000 worth of local currency in India or Switzerland. PPP adjustment accounts for these cost-of-living differences.",
      },
    },
    {
      "@type": "Question",
      name: "What does the Big Mac Index mean?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The Big Mac Index, created by The Economist, is an informal way to compare purchasing power between countries. We show how many Big Macs your annual salary could buy, giving you an intuitive sense of your salary's real-world purchasing power in each country.",
      },
    },
    {
      "@type": "Question",
      name: "Is this service free? Do I need to create an account?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, Am I Paid Fairly? is completely free to use. No login, no registration, and no paywall. We believe salary transparency should be accessible to everyone.",
      },
    },
  ],
};

export const metadata: Metadata = {
  alternates: {
    canonical: "https://amipaidfairly.com",
    languages: {
      en: "https://amipaidfairly.com",
      ko: "https://amipaidfairly.com/ko",
      "x-default": "https://amipaidfairly.com",
    },
  },
};

export default function Home() {
  const occupations = getOccupations();
  const countries = getCountries();

  return (
    <main className="bg-gradient-to-br from-slate-950 to-slate-900 px-4">
      {/* JSON-LD 구조화 데이터 */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero + Form */}
      <section className="min-h-[calc(100dvh-3.5rem)] flex flex-col items-center justify-center py-12 sm:py-16">
        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-slate-500 text-sm mb-2">
            Based on data from 42 countries
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 leading-tight">
            Are you paid fairly
            <br />
            compared to the world?
          </h1>
          <p className="text-slate-400 text-sm mt-3 max-w-xs mx-auto">
            Enter your job and salary to see how you compare globally
          </p>
        </div>

        {/* Form */}
        <div className="w-full max-w-md">
          <SalaryForm occupations={occupations} countries={countries} />
          <ReportCta locale="en" className="mt-4" />
        </div>

        {/* Stats banner */}
        <div className="flex items-center justify-center gap-4 sm:gap-6 mt-8">
          <div className="text-center">
            <p className="text-lg sm:text-xl font-bold text-slate-100">42</p>
            <p className="text-[11px] text-slate-500">Countries</p>
          </div>
          <div className="w-px h-8 bg-dark-border" />
          <div className="text-center">
            <p className="text-lg sm:text-xl font-bold text-slate-100">175+</p>
            <p className="text-[11px] text-slate-500">Occupations</p>
          </div>
          <div className="w-px h-8 bg-dark-border" />
          <div className="text-center">
            <p className="text-lg sm:text-xl font-bold text-slate-100">98</p>
            <p className="text-[11px] text-slate-500">Cities</p>
          </div>
        </div>

        {/* Relocate CTA */}
        <div className="mt-8">
          <Link
            href="/relocate"
            className="inline-flex items-center gap-2 bg-slate-800/60 hover:bg-slate-700/60 border border-dark-border hover:border-slate-600 transition-colors rounded-xl px-5 py-3 text-sm text-slate-300 hover:text-slate-100"
          >
            <span>Thinking about relocating?</span>
            <span className="text-emerald-400 font-semibold">Try Relocation Calculator &rarr;</span>
          </Link>
        </div>

        {/* Recent Searches */}
        <div className="mt-8">
          <RecentSearches />
        </div>

        {/* Popular Comparisons */}
        <div className="mt-8 w-full max-w-md">
          <h2 className="text-sm font-semibold text-slate-300 mb-3 text-center">
            Popular Comparisons
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {[
              { href: "/compare/software-engineer/united-states-vs-india", label: "SW Engineer: US vs India" },
              { href: "/compare/software-engineer/united-states-vs-united-kingdom", label: "SW Engineer: US vs UK" },
              { href: "/compare-cities/software-engineer/new-york-vs-london", label: "SW Engineer: NYC vs London" },
              { href: "/compare/data-scientist/united-states-vs-germany", label: "Data Scientist: US vs DE" },
              { href: "/compare/nurse/united-states-vs-australia", label: "Nurse: US vs Australia" },
              { href: "/compare-cities/data-scientist/san-francisco-vs-london", label: "Data Scientist: SF vs London" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs text-slate-400 hover:text-emerald-400 transition-colors bg-slate-800/40 rounded-lg px-3 py-2 border border-dark-border hover:border-slate-600"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <Link
          href="/take-home-pay-calculator"
          className="mt-8 w-full max-w-md block rounded-xl border border-emerald-800/60 bg-emerald-950/20 px-4 py-3 text-center text-sm text-slate-300 hover:border-emerald-600 transition-colors"
        >
          <span className="font-semibold text-slate-100">New: take-home pay calculator</span> · net salary in 7 countries →
        </Link>
        <div className="mt-3 w-full max-w-md grid grid-cols-2 gap-3 text-sm">
          <Link href="/offer-comparison" className="rounded-xl border border-dark-border bg-slate-900/50 px-3 py-2.5 text-slate-300 hover:border-slate-500 text-center">
            Compare offers abroad →
          </Link>
          <Link href="/salary-quiz" className="rounded-xl border border-dark-border bg-slate-900/50 px-3 py-2.5 text-slate-300 hover:border-slate-500 text-center">
            Salary quiz →
          </Link>
        </div>

        {/* Visa & Relocation Guides */}
        <div className="mt-8 w-full max-w-md">
          <h2 className="text-sm font-semibold text-slate-300 mb-3 text-center">
            Work Visa Salary Guides 2026
          </h2>
          <Link
            href="/visa-salary-thresholds"
            className="block text-center text-xs text-emerald-400 hover:text-emerald-300 transition-colors bg-slate-800/40 rounded-lg px-3 py-2 border border-dark-border hover:border-slate-600 mb-2"
          >
            Visa salary thresholds for software engineers in 16 countries &rarr;
          </Link>
          <div className="grid grid-cols-2 gap-2">
            {[
              { href: "/blog/uk-skilled-worker-visa-software-engineer-2026", label: "UK Skilled Worker" },
              { href: "/blog/us-h1b-weighted-lottery-software-engineer-2026", label: "US H-1B lottery" },
              { href: "/blog/canada-work-visa-software-engineer-2026", label: "Canada work visa" },
              { href: "/blog/australia-skills-in-demand-visa-software-engineer-2026", label: "Australia SID visa" },
              { href: "/blog/spain-eu-blue-card-highly-qualified-salary-software-engineer-2026", label: "Spain EU Blue Card" },
              { href: "/blog/software-engineer-salary-south-korea-2026", label: "Korea developer pay" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs text-slate-400 hover:text-emerald-400 transition-colors bg-slate-800/40 rounded-lg px-3 py-2 border border-dark-border hover:border-slate-600"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-slate-600 text-xs mt-6 text-center">
          No login required · 100% free · Data from OECD &amp; BLS
        </p>

        {/* Last Updated + Disclaimer */}
        <p className="text-slate-600 text-[11px] mt-3 text-center">
          Data last updated: December 2026
        </p>
        <p className="text-slate-700 text-[11px] mt-1 text-center max-w-sm">
          Estimated from OECD &amp; BLS data, calibrated to national statistics where available. Actual salaries vary by
          experience, company, and region.
        </p>
      </section>

      {/* FAQ Section */}
      <section className="max-w-2xl mx-auto pb-16">
        <h2 className="text-xl font-bold text-slate-100 mb-6 text-center">
          Frequently Asked Questions
        </h2>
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
    </main>
  );
}
