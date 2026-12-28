"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import MoneyInput, { symbolPadding } from "@/components/MoneyInput";
import { currentHref, readAmounts, resultHref, stashAmounts } from "@/lib/private-amount";
import type { ResultView } from "@/lib/result-view";
import ResultClient from "./ResultClient";

interface Props {
  job: string;
  jobTitle: string;
  country: string;
  countryName: string;
  currency: string;
  currencySymbol: string;
}

type Phase = "loading" | "ask" | "error" | "done";

export default function ResultLoader({ job, jobTitle, country, countryName, currency, currencySymbol }: Props) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [view, setView] = useState<ResultView | null>(null);
  const [salary, setSalary] = useState(0);

  const load = useCallback(
    async (amount: number) => {
      setSalary(amount);
      setPhase("loading");
      const href = resultHref(job, country);
      stashAmounts(href, { salary: String(amount) });
      if (currentHref() !== href) window.history.replaceState(null, "", href);
      try {
        const res = await fetch("/api/result", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ job, country, salary: amount }),
        });
        if (!res.ok) throw new Error(String(res.status));
        setView(await res.json());
        setPhase("done");
      } catch {
        setPhase("error");
      }
    },
    [job, country]
  );

  useEffect(() => {
    // 공유받은 링크(pct만 있음)로 온 사람에게는 이전에 넣은 값 대신 입력 칸을 보여 준다
    const saved = readAmounts(currentHref()).salary;
    const amount = Math.round(Number((saved ?? "").replace(/[,\s]/g, "")));
    if (Number.isSafeInteger(amount) && amount > 0) void load(amount);
    else setPhase("ask");
  }, [load]);

  if (phase === "done" && view) return <ResultClient {...view} onRecompare={load} />;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (salary > 0) void load(salary);
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 px-4 py-8">
      <div className="mx-auto flex max-w-lg flex-col gap-6">
        <Link href="/" className="text-sm text-slate-500 hover:text-slate-300">
          ← New comparison
        </Link>
        {phase === "loading" ? (
          <div role="status" aria-label="Loading your result" className="flex flex-col gap-4">
            <div className="mx-auto h-9 w-48 animate-pulse rounded bg-slate-800" />
            <div className="h-40 animate-pulse rounded-2xl bg-slate-800/60" />
            <div className="h-40 animate-pulse rounded-2xl bg-slate-800/60" />
          </div>
        ) : (
          <form onSubmit={submit} className="rounded-2xl border border-dark-border bg-dark-card p-5">
            <h1 className="text-xl font-bold text-slate-50">
              {jobTitle} in {countryName}: how does your salary compare?
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Your salary stays out of the page address, so it isn&apos;t kept in links or server logs.
            </p>
            {phase === "error" && (
              <p role="alert" className="mt-3 text-sm text-red-400">
                We couldn&apos;t load your result. Please try again.
              </p>
            )}
            <label htmlFor="result-salary" className="mt-4 block text-xs text-slate-400">
              Annual gross salary before tax ({currency})
            </label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">{currencySymbol}</span>
              <MoneyInput
                id="result-salary"
                value={salary}
                onValueChange={setSalary}
                required
                style={{ paddingLeft: symbolPadding(currencySymbol, 12) }}
                className="w-full rounded-lg border border-dark-border bg-slate-800 py-2.5 pr-3 text-slate-100 focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue"
              />
            </div>
            <button type="submit" className="mt-4 w-full rounded-lg bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-500">
              Compare my salary
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
