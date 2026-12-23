import type { Metadata } from "next";
import Link from "next/link";
import FxSalaryTable from "@/components/FxSalaryTable";
import { buildFxReport, currencyMoves } from "@/lib/fx-report";
import { ECB_PAGE } from "@/lib/fx";

export const revalidate = 86400; // refresh ECB rates once a day

const URL = "https://amipaidfairly.com/fx-salary-report";
const title = "Salaries at This Month's Exchange Rates: Monthly FX Report";
const description =
  "Salary estimates for 39 countries converted to US dollars at the ECB's monthly average reference rates, compared with last month. See how currency moves change what a salary abroad is worth.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: {
    canonical: URL,
    languages: { en: URL, ko: "https://amipaidfairly.com/ko/fx-salary-report", "x-default": URL },
  },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

const CARDS: [string, number, string][] = [
  ["EUR", 1, "1 euro"],
  ["GBP", 1, "1 pound"],
  ["JPY", 100, "100 yen"],
  ["KRW", 1000, "1,000 won"],
  ["CAD", 1, "1 Canadian dollar"],
  ["AUD", 1, "1 Australian dollar"],
  ["SGD", 1, "1 Singapore dollar"],
  ["CHF", 1, "1 Swiss franc"],
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthName = (key: string) => MONTHS[Number(key.slice(5, 7)) - 1];
const pct = (v: number) => `${v > 0 ? "+" : ""}${(v * 100).toFixed(1)}%`;
const dollars = (v: number) => `$${v.toFixed(v >= 10 ? 2 : 3)}`;

export default async function FxReportPage() {
  const rep = await buildFxReport("en");
  const partial = rep.fx.asOf.startsWith(rep.nowKey);
  const nowLabel = partial ? `${monthName(rep.nowKey)} 1–${Number(rep.fx.asOf.slice(8, 10))}` : monthName(rep.nowKey);
  const prevLabel = monthName(rep.prevKey);
  const byCur = new Map(rep.rows.map((r) => [r.currency, r]));
  const moves = currencyMoves(rep.rows, "USD");
  const up = moves.filter((m) => m.change > 0.0005).slice(0, 3);
  const down = moves.filter((m) => m.change < -0.0005).slice(-3).reverse();
  const weaker = moves.filter((m) => m.change < -0.0005).length;
  const names = (m: (typeof moves)[number]) =>
    m.countries.length > 3 ? `${m.countries.slice(0, 3).map((c) => c.name).join(", ")} and others` : m.countries.map((c) => c.name).join(", ");

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/" className="hover:text-slate-300">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">Monthly FX salary report</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-3">Salaries at This Month&apos;s Exchange Rates</h1>
      <p className="text-slate-400 leading-relaxed mb-2">
        Salaries abroad are set in local currency, so their dollar value changes every month. This report converts our estimates at the ECB&apos;s
        monthly average reference rates and compares {nowLabel} with {prevLabel}.
      </p>
      <p className="text-xs text-slate-500 mb-8">
        Rates as of {rep.fx.asOf} · {rep.fx.live ? "refreshed daily" : "using stored rates"}
      </p>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 mb-8 space-y-3 text-slate-300 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-100">{nowLabel} in brief</h2>
        <p>
          Compared with {prevLabel}, {weaker} of {moves.length} currencies lost value against the dollar
          {weaker > moves.length / 2 ? ", so most salaries abroad are worth less in dollars." : ", so most salaries abroad are worth more in dollars."}
        </p>
        {up.length > 0 && (
          <p>
            Gainers against the dollar: {up.map((m) => `${m.currency} (${pct(m.change)})`).join(", ")}. Salaries in {names(up[0])} are worth that
            much more.
          </p>
        )}
        {down.length > 0 && (
          <p>
            The biggest fallers were {down.map((m) => `${m.currency} (${pct(m.change)})`).join(", ")}, so salaries in {names(down[0])} are worth that
            much less.
          </p>
        )}
      </section>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
        {CARDS.map(([cur, unit, label]) => {
          const r = byCur.get(cur);
          if (!r) return null;
          const ch = r.now / r.prev - 1;
          return (
            <div key={cur} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <p className="text-xs text-slate-400">{label}</p>
              <p className="text-lg font-bold text-white tabular-nums">{dollars(r.now * unit)}</p>
              <p className={`text-xs tabular-nums ${ch > 0 ? "text-emerald-400" : ch < 0 ? "text-rose-400" : "text-slate-400"}`}>
                {pct(ch)} vs {prevLabel}
              </p>
            </div>
          );
        })}
      </div>

      <h2 className="text-xl font-bold text-slate-100 mb-2">What a salary abroad is worth in dollars</h2>
      <p className="text-sm text-slate-400 mb-4">
        Our salary estimates in local currency, converted at the {nowLabel} average rate. The last column is the change caused by exchange rates alone.
      </p>
      <FxSalaryTable locale="en" base="USD" rows={rep.rows} occupations={rep.occupations} nowLabel={nowLabel} prevLabel={prevLabel} />

      <section className="mt-12 text-sm text-slate-400 leading-relaxed space-y-3">
        <h2 className="text-lg font-bold text-slate-100">How it works</h2>
        <p>
          Cross rates come from the euro reference rates the European Central Bank publishes every working day, averaged by month. The current month
          is averaged up to the date shown. Chilean, Colombian and Costa Rican pesos and colones are not in the ECB series and are left out.
        </p>
        <p>
          Other pages on this site convert salaries at fixed exchange rates. The local-currency salaries are the same here; only the conversion rate
          differs, so dollar figures can differ from other pages for currencies that have moved a lot.
        </p>
        <p>
          For your own numbers, try the{" "}
          <Link href="/take-home-pay-calculator" className="text-emerald-400 hover:underline">take-home pay calculator</Link> or the{" "}
          <Link href="/savings-simulator" className="text-emerald-400 hover:underline">10-year savings simulator</Link>.
        </p>
        <h2 className="text-lg font-bold text-slate-100 pt-4">Sources</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <a href={ECB_PAGE} className="text-emerald-400 hover:underline" rel="noopener">European Central Bank, euro foreign exchange reference rates</a>
          </li>
          <li>Salary estimates: Am I Paid Fairly dataset (BLS and OECD baselines, calibrated to national statistics for some countries)</li>
        </ul>
      </section>
    </main>
  );
}
