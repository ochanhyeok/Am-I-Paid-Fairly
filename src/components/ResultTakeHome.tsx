"use client";

import Link from "next/link";
import { calcTakeHome, TAX_COUNTRIES, type TaxCountry } from "@/lib/tax";
import { trackEvent } from "@/lib/analytics";
import { stashAmounts } from "@/lib/private-amount";

interface Props {
  countryCode: string;
  currency: string;
  currencySymbol: string;
  salaryLocal: number;
  occupationSlug: string;
  occupationCategory: string;
}

function money(v: number, symbol: string, currency: string) {
  const n = Math.round(v).toLocaleString("en-US");
  return /^[A-Z]{2,}$/.test(symbol) || symbol === "kr" ? `${currency} ${n}` : `${symbol}${n}`;
}

// 결과 페이지: 세후 금액과 다음에 볼 거리
export default function ResultTakeHome({
  countryCode,
  currency,
  currencySymbol,
  salaryLocal,
  occupationSlug,
  occupationCategory,
}: Props) {
  const supported = TAX_COUNTRIES.includes(countryCode as TaxCountry);
  const r = supported ? calcTakeHome(countryCode as TaxCountry, salaryLocal) : null;
  const calcHref = `/take-home-pay-calculator?country=${countryCode}`;

  const next: [string, string, string][] = [
    [`/rankings/${occupationSlug}`, "Where does this job pay most?", "42-country ranking"],
    ["/relocate", "What if you moved?", "Relocation calculator"],
  ];
  if (occupationCategory === "Tech") next.push(["/visa-salary-thresholds", "Could you get a work visa?", "Salary thresholds in 16 countries"]);
  next.push(["/offer-comparison", "Weighing an offer abroad?", "Compare offers after tax"]);
  next.push(["/salary-quiz", "Which country pays more?", "10-round salary quiz"]);

  return (
    <div className="flex flex-col gap-4">
      {r && (
        <Link
          href={calcHref}
          onClick={() => {
            stashAmounts(calcHref, { salary: String(Math.round(salaryLocal)) });
            trackEvent("result_take_home_click", { country: countryCode });
          }}
          className="block bg-dark-card rounded-2xl p-5 border border-emerald-800/60 hover:border-emerald-600 transition-colors"
        >
          <p className="text-slate-400 text-xs">Estimated take-home pay</p>
          <p className="text-2xl font-extrabold text-emerald-300 mt-1">
            {money(r.net / 12, currencySymbol, currency)}
            <span className="text-sm font-medium text-slate-400"> / month</span>
          </p>
          <p className="text-slate-500 text-xs mt-1">
            {money(r.net, currencySymbol, currency)} a year after tax and social insurance ({(r.effectiveRate * 100).toFixed(0)}%
            deducted). See the breakdown and compare 7 countries →
          </p>
        </Link>
      )}
      {!r && (
        <Link
          href="/take-home-pay-calculator"
          className="block bg-dark-card rounded-2xl p-4 border border-dark-border hover:border-emerald-600 text-sm text-slate-300"
        >
          What would this salary leave you after tax in the US, UK, Germany, Japan, Korea, Singapore or Australia? →
        </Link>
      )}
      <div className="bg-dark-card rounded-2xl p-5 border border-dark-border">
        <h3 className="text-slate-200 font-bold text-sm mb-3">Keep exploring</h3>
        <div className="grid grid-cols-2 gap-2">
          {next.map(([href, title, sub]) => (
            <Link
              key={href}
              href={href}
              onClick={() => trackEvent("result_next_click", { target: href })}
              className="bg-slate-800/50 hover:bg-slate-700/50 rounded-xl p-3 border border-dark-border hover:border-slate-600 transition-colors"
            >
              <p className="text-slate-200 text-sm font-semibold">{title}</p>
              <p className="text-slate-500 text-xs mt-0.5">{sub}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
