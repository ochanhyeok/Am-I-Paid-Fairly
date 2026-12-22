import type { Metadata } from "next";
import Link from "next/link";
import TakeHomeCalculator from "@/components/TakeHomeCalculator";
import { buildTaxCountryMeta } from "@/lib/tax/meta";
import { TAX_SOURCES } from "@/lib/tax";

const URL = "https://amipaidfairly.com/take-home-pay-calculator";
const title = "Take-Home Pay Calculator: Net Salary in 7 Countries (2026)";
const description =
  "Estimate your take-home pay after income tax and social insurance in the US, UK, Germany, Japan, South Korea, Singapore and Australia, and see what the same salary leaves you in each country.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: {
    canonical: URL,
    languages: { en: URL, ko: "https://amipaidfairly.com/ko/take-home-pay-calculator", "x-default": URL },
  },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function TakeHomePage() {
  const { countries, usBigMac } = buildTaxCountryMeta("en");
  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/" className="hover:text-slate-300">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">Take-home pay calculator</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-3">Take-Home Pay Calculator (2026)</h1>
      <p className="text-slate-400 leading-relaxed mb-8">
        Enter a gross salary to see income tax, social insurance and what you actually keep, then compare the same salary across seven
        countries. The default salary is our software engineer estimate for each country.
      </p>
      <TakeHomeCalculator locale="en" countries={countries} usBigMac={usBigMac} />

      <Link
        href="/savings-simulator"
        className="mt-8 block rounded-2xl border border-emerald-800/60 bg-emerald-950/20 p-5 hover:border-emerald-500 transition-colors"
      >
        <p className="font-semibold text-emerald-200">How much would you save in 10 years?</p>
        <p className="text-sm text-slate-400 mt-1">
          Take-home pay is one year. The savings simulator adds living costs, pay rises and returns, and compares ten years in seven countries. →
        </p>
      </Link>

      <section className="mt-12 text-sm text-slate-400 leading-relaxed space-y-3">
        <h2 className="text-lg font-bold text-slate-100">How the estimate works</h2>
        <p>
          We apply each country&apos;s 2026 income tax brackets and employee social insurance contributions for a single person with no
          children and salary income only. US figures use the standard deduction; the UK uses rates for England; Germany assumes tax class
          I, no church tax and the average health insurance top-up; Japan uses Tokyo health insurance rates for under-40s; Singapore
          assumes a foreign employee unless you tick the CPF box. Employer contributions, bonuses, local surcharges and personal reliefs
          are not included, so treat the result as an estimate rather than a payslip.
        </p>
        <p>
          Exchange rates are the ones our salary comparison uses, and purchasing power uses Big Mac price ratios rather than World Bank PPP.
          Want to know what your job pays elsewhere?{" "}
          <Link href="/offer-comparison" className="text-emerald-400 hover:text-emerald-300">Compare job offers side by side</Link>,{" "}
          <Link href="/browse" className="text-emerald-400 hover:text-emerald-300">browse salaries by occupation</Link> or check{" "}
          <Link href="/visa-salary-thresholds" className="text-emerald-400 hover:text-emerald-300">work visa salary thresholds</Link>.
        </p>
        <h2 className="text-lg font-bold text-slate-100 pt-4">Sources</h2>
        <ul className="list-disc pl-5 space-y-1">
          {TAX_SOURCES.map((s) => (
            <li key={s.country}>{s.en}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
