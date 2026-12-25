"use client";

import { keepNumbers } from "@/lib/keep-numbers";
import { useMemo, useState } from "react";
import type { FxCountryRow, FxOccupation } from "@/lib/fx-report";
import { trackEvent } from "@/lib/analytics";

interface Props {
  locale: "en" | "ko";
  base: "KRW" | "USD";
  rows: FxCountryRow[];
  occupations: FxOccupation[];
  nowLabel: string;
  prevLabel: string;
}

const T = {
  en: {
    job: "Occupation",
    country: "Country",
    local: "Salary (local currency)",
    now: (m: string) => `In USD, ${m}`,
    change: (m: string) => `vs ${m}`,
  },
  ko: {
    job: "직업",
    country: "나라",
    local: "연봉 (현지 통화)",
    now: (m: string) => `원화 환산 (${m})`,
    change: (m: string) => `${m} 대비`,
  },
};

function fmtBase(v: number, base: "KRW" | "USD"): string {
  if (base === "KRW") {
    const man = Math.round(v / 10000);
    return man >= 10000
      ? `${Math.floor(man / 10000)}억${man % 10000 ? `\u00a0${(man % 10000).toLocaleString("ko-KR")}만` : ""}\u00a0원`
      : `${man.toLocaleString("ko-KR")}만\u00a0원`;
  }
  return `$${Math.round(v).toLocaleString("en-US")}`;
}

function fmtLocal(v: number, currency: string): string {
  return `${currency} ${Math.round(v).toLocaleString("en-US")}`;
}

export default function FxSalaryTable({ locale, base, rows, occupations, nowLabel, prevLabel }: Props) {
  const t = T[locale];
  const [job, setJob] = useState(occupations.some((o) => o.slug === "software-engineer") ? "software-engineer" : occupations[0].slug);
  const occ = occupations.find((o) => o.slug === job)!;

  const table = useMemo(
    () =>
      rows
        .filter((r) => occ.local[r.code] != null)
        .map((r) => {
          const local = occ.local[r.code];
          const now = local * r.now;
          return { r, local, now, change: r.now / r.prev - 1 };
        })
        .sort((a, b) => b.now - a.now),
    [rows, occ]
  );

  return keepNumbers(
    <div className="space-y-4">
      <label className="block max-w-sm">
        <span className="text-xs text-slate-400">{t.job}</span>
        <select
          value={job}
          onChange={(e) => {
            setJob(e.target.value);
            trackEvent("fx_report_job", { occupation: e.target.value });
          }}
          className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2.5 text-slate-100"
        >
          {occupations.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400">
            <tr>
              <th className="px-3 py-2 text-left">{t.country}</th>
              <th className="px-3 py-2 text-right hidden sm:table-cell">{t.local}</th>
              <th className="px-3 py-2 text-right">{t.now(nowLabel)}</th>
              <th className="px-3 py-2 text-right">{t.change(prevLabel)}</th>
            </tr>
          </thead>
          <tbody>
            {table.map(({ r, local, now, change }) => (
              <tr key={r.code} className={`border-t border-slate-800 ${r.currency === base ? "bg-emerald-950/30" : ""}`}>
                <td className="px-3 py-2 text-slate-200">
                  <span className="whitespace-nowrap">{r.flag}&nbsp;{r.name}</span>
                </td>
                <td className="px-3 py-2 text-right text-slate-400 tabular-nums hidden sm:table-cell">{fmtLocal(local, r.currency)}</td>
                <td className="px-3 py-2 text-right text-slate-100 tabular-nums">{fmtBase(now, base)}</td>
                <td
                  className={`px-3 py-2 text-right tabular-nums ${
                    r.currency === base ? "text-slate-500" : change > 0.0005 ? "text-emerald-400" : change < -0.0005 ? "text-rose-400" : "text-slate-400"
                  }`}
                >
                  {r.currency === base ? "—" : `${change > 0 ? "+" : ""}${(change * 100).toFixed(1)}%`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
