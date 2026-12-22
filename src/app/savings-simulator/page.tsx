import type { Metadata } from "next";
import Link from "next/link";
import SavingsSimulator from "@/components/SavingsSimulator";
import { buildSavingsMeta } from "@/lib/savings-meta";
import { TAX_SOURCES } from "@/lib/tax";

const URL = "https://amipaidfairly.com/savings-simulator";
const title = "10-Year Savings Simulator: How Much Would You Save in 7 Countries?";
const description =
  "Enter your job, salary and living costs to see how much you could save over 10 years in the US, UK, Germany, Japan, South Korea, Singapore and Australia, after 2026 income tax and social insurance.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: {
    canonical: URL,
    languages: { en: URL, ko: "https://amipaidfairly.com/ko/savings-simulator", "x-default": URL },
  },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function SavingsSimulatorPage() {
  const { countries, occupations } = buildSavingsMeta("en");
  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/" className="hover:text-slate-300">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">10-year savings simulator</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-3">10-Year Savings Simulator</h1>
      <p className="text-slate-400 leading-relaxed mb-8">
        A higher salary only matters if more of it is left at the end of the month. Pick your job, enter what you earn and spend now,
        and see how much you would have after ten years in seven countries, after tax and living costs.
      </p>
      <SavingsSimulator locale="en" countries={countries} occupations={occupations} />

      <section className="mt-12 text-sm text-slate-400 leading-relaxed space-y-3">
        <h2 className="text-lg font-bold text-slate-100">How the simulation works</h2>
        <p>
          Each year we take the gross salary, apply 2026 income tax and employee social insurance with the same engine as our{" "}
          <Link href="/take-home-pay-calculator" className="text-emerald-400 hover:underline">take-home pay calculator</Link>, subtract twelve
          months of living costs, and add what is left to savings. Savings grow by the return you enter. Everything is in today&apos;s money:
          the pay rise and the return are meant after inflation.
        </p>
        <p>
          Salaries abroad use our estimate for your occupation in each country. In &quot;same position&quot; mode, if you earn 10% above the
          local average now, you earn 10% above the local average abroad. In &quot;same salary&quot; mode you keep your current salary,
          converted at the exchange rates used across this site.
        </p>
        <p>
          Living costs abroad are your current costs scaled by the ratio of Big Mac prices. That is a rough price level, not a cost-of-living
          index: it does not capture rent in expensive cities such as San Francisco, London or Singapore, and US health insurance premiums are not
          deducted. Treat the result as a comparison of countries, not a forecast for your own bank balance.
        </p>
        <p>Assumes a single person with no dependants and only employment income. Salary figures are estimates; see the About page.</p>
        <h2 className="text-lg font-bold text-slate-100 pt-4">Sources</h2>
        <ul className="list-disc pl-5 space-y-1">
          {TAX_SOURCES.map((s) => (
            <li key={s.en}>{s.en}</li>
          ))}
          <li>Salary estimates: Am I Paid Fairly dataset (BLS and OECD baselines, calibrated to national statistics for some countries)</li>
          <li>Price levels: Big Mac prices used across this site</li>
        </ul>
      </section>
    </main>
  );
}
