"use client";

import { useEffect, useState } from "react";
import SalarySubmissionCard from "@/components/SalarySubmissionCard";
import type { ReportCountry, ReportOccupation } from "@/lib/report-meta";

// 제보 페이지: 직업·국가를 고르면 바로 아래 제보 카드가 그 칸으로 바뀐다.
// ?job=software-engineer&country=KR 로 들어오면 미리 골라 둔다.
export default function ReportSalaryPicker({
  locale,
  occupations,
  countries,
  defaultCountry,
}: {
  locale: "en" | "ko";
  occupations: ReportOccupation[];
  countries: ReportCountry[];
  defaultCountry: string;
}) {
  const [job, setJob] = useState("software-engineer");
  const [country, setCountry] = useState(defaultCountry);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const j = q.get("job");
    const c = q.get("country")?.toUpperCase();
    if (j && occupations.some((o) => o.slug === j)) setJob(j);
    if (c && countries.some((x) => x.code === c)) setCountry(c);
  }, [occupations, countries]);

  const occ = occupations.find((o) => o.slug === job) ?? occupations[0];
  const ctry = countries.find((c) => c.code === country) ?? countries[0];
  const groups = Array.from(new Set(occupations.map((o) => o.group)));
  const selectClass =
    "mt-1.5 w-full appearance-none rounded-xl border border-slate-700 bg-slate-900/70 px-3.5 py-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500";

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-slate-300">
          {locale === "ko" ? "직업" : "Job"}
          <select value={job} onChange={(e) => setJob(e.target.value)} className={selectClass}>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {occupations
                  .filter((o) => o.group === g)
                  .map((o) => (
                    <option key={o.slug} value={o.slug}>
                      {o.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-300">
          {locale === "ko" ? "일하는 나라" : "Country you work in"}
          <select value={country} onChange={(e) => setCountry(e.target.value)} className={selectClass}>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <SalarySubmissionCard
        key={`${occ.slug}-${ctry.code}`}
        occupationSlug={occ.slug}
        occupationTitle={occ.label}
        countryCode={ctry.code}
        countryName={ctry.label}
        currency={ctry.currency}
        currencySymbol={ctry.currencySymbol}
        locale={locale}
        variant="page"
      />
    </div>
  );
}
