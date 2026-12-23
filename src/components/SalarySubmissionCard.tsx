"use client";

import { useEffect, useState, FormEvent } from "react";
import { trackEvent } from "@/lib/analytics";

// 익명 연봉 제보 카드. NEXT_PUBLIC_SALARY_SUBMISSIONS=on 일 때만 결과 화면에 나온다.
// 브라우저는 /api/submissions, /api/stats (Next.js 라우트)만 부르고, 실제 저장은 서버 쪽 Spring API가 한다.

type ExperienceBand = "Y0_1" | "Y2_4" | "Y5_9" | "Y10_PLUS";
type CompanySizeBand = "S1_49" | "S50_299" | "S300_999" | "S1000_PLUS";
type CompanyType =
  | "LARGE_IT_SERVICES"
  | "SMALL_IT_SERVICES"
  | "BIG_TECH"
  | "FINANCE"
  | "STARTUP"
  | "GLOBAL_COMPANY"
  | "OTHER_IN_HOUSE";

interface CellStats {
  available: boolean;
  sampleSize: number | null;
  p25: number | null;
  median: number | null;
  p75: number | null;
  currency: string;
}

interface Props {
  occupationSlug: string;
  occupationTitle: string;
  countryCode: string;
  countryName: string;
  currency: string;
  currencySymbol: string;
  salaryLocal: number;
}

const EXPERIENCE_OPTIONS: { value: ExperienceBand; label: string }[] = [
  { value: "Y0_1", label: "0–1 years" },
  { value: "Y2_4", label: "2–4 years" },
  { value: "Y5_9", label: "5–9 years" },
  { value: "Y10_PLUS", label: "10+ years" },
];

const COMPANY_OPTIONS: { value: CompanySizeBand; label: string }[] = [
  { value: "S1_49", label: "1–49 employees" },
  { value: "S50_299", label: "50–299 employees" },
  { value: "S300_999", label: "300–999 employees" },
  { value: "S1000_PLUS", label: "1,000+ employees" },
];

// 같은 직업·국가라도 회사 유형에 따라 연봉 시장이 다르다 (예: 한국의 대기업 SI, 중소 SI, 빅테크)
const COMPANY_TYPE_OPTIONS: { value: CompanyType; label: string }[] = [
  { value: "BIG_TECH", label: "Big tech or platform company" },
  { value: "LARGE_IT_SERVICES", label: "Large IT services / system integrator" },
  { value: "SMALL_IT_SERVICES", label: "Small or mid-size IT services / agency" },
  { value: "FINANCE", label: "Bank, insurer or fintech" },
  { value: "STARTUP", label: "Startup" },
  { value: "GLOBAL_COMPANY", label: "Local office of a global company" },
  { value: "OTHER_IN_HOUSE", label: "In-house team at another kind of company" },
];

// 이 값보다 작은 연봉은 단위를 잘못 넣었을 가능성이 높다 (현지 통화 기준)
const SUSPICIOUSLY_LOW: Record<string, number> = { KRW: 5_000_000, JPY: 1_000_000, INR: 100_000 };

type Phase = "idle" | "sending" | "approved" | "pending" | "duplicate" | "error";

function formatMoney(value: number, symbol: string) {
  return `${symbol}${Math.round(value).toLocaleString("en-US")}`;
}

export default function SalarySubmissionCard({
  occupationSlug,
  occupationTitle,
  countryCode,
  countryName,
  currency,
  currencySymbol,
  salaryLocal,
}: Props) {
  const [stats, setStats] = useState<CellStats | null>(null);
  const [open, setOpen] = useState(false);
  const [experience, setExperience] = useState<ExperienceBand | "">("");
  const [baseSalary, setBaseSalary] = useState(String(Math.round(salaryLocal)));
  const [totalComp, setTotalComp] = useState("");
  const [companySize, setCompanySize] = useState<CompanySizeBand | "">("");
  const [companyType, setCompanyType] = useState<CompanyType | "">("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // 봇 함정용 숨김 필드
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams({ occupation: occupationSlug, country: countryCode });
    fetch(`/api/stats?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setStats(data))
      .catch(() => setStats(null));
  }, [occupationSlug, countryCode]);

  const base = Number(baseSalary.replace(/[^0-9]/g, ""));
  const total = totalComp ? Number(totalComp.replace(/[^0-9]/g, "")) : undefined;
  const lowThreshold = SUSPICIOUSLY_LOW[currency] ?? 1_000;
  const looksTooLow = base > 0 && base < lowThreshold;
  const canSubmit = Boolean(experience) && base > 0 && consent && phase !== "sending";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setPhase("sending");
    setMessage("");
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occupationSlug,
          countryCode,
          experienceBand: experience,
          baseSalary: base,
          totalComp: total,
          companySizeBand: companySize || undefined,
          companyType: companyType || undefined,
          consent,
          website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 202) {
        const status = data.status === "APPROVED" ? "approved" : "pending";
        setPhase(status);
        trackEvent("submit_salary", { occupation: occupationSlug, country: countryCode, status });
      } else if (res.status === 409) {
        setPhase("duplicate");
      } else {
        setPhase("error");
        setMessage(res.status === 400 && data.message ? data.message : "");
      }
    } catch {
      setPhase("error");
    }
  }

  const done = phase === "approved" || phase === "pending" || phase === "duplicate";

  return (
    <div className="bg-dark-card rounded-2xl p-5 border border-dark-border">
      <h3 className="text-slate-200 font-bold text-sm">
        What {occupationTitle}s in {countryName} actually report
      </h3>

      {stats?.available && stats.median !== null ? (
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-slate-500 text-[11px]">25th pct</p>
            <p className="text-slate-200 text-sm font-semibold">{formatMoney(stats.p25 ?? 0, currencySymbol)}</p>
          </div>
          <div>
            <p className="text-slate-500 text-[11px]">Median</p>
            <p className="text-emerald-400 text-base font-bold">{formatMoney(stats.median, currencySymbol)}</p>
          </div>
          <div>
            <p className="text-slate-500 text-[11px]">75th pct</p>
            <p className="text-slate-200 text-sm font-semibold">{formatMoney(stats.p75 ?? 0, currencySymbol)}</p>
          </div>
          <p className="col-span-3 text-slate-500 text-[11px] mt-1">
            From {stats.sampleSize} anonymous reports · base salary, {stats.currency}
          </p>
        </div>
      ) : (
        <p className="text-slate-400 text-xs mt-2">
          Not enough reports yet. We publish real numbers once at least 5 people share theirs. Yours could
          be one of them.
        </p>
      )}

      {done ? (
        <p className="text-emerald-400 text-sm mt-4" role="status">
          {phase === "approved" && "Thanks! Your report is in and will count toward the numbers above."}
          {phase === "pending" && "Thanks! Your report will be added after a quick review."}
          {phase === "duplicate" && "You already shared a salary for this job and country today."}
        </p>
      ) : !open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full mt-4 bg-dark-border hover:bg-slate-600 text-slate-200 text-sm py-2.5 rounded-lg transition-colors font-medium"
        >
          Share my salary anonymously
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="absolute -left-[9999px] h-px w-px opacity-0"
          />
          <label className="text-xs text-slate-400">
            Years of experience
            <select
              required
              value={experience}
              onChange={(e) => setExperience(e.target.value as ExperienceBand)}
              className="mt-1 w-full bg-slate-900 border border-dark-border rounded-lg px-3 py-2 text-sm text-slate-200"
            >
              <option value="">Select…</option>
              {EXPERIENCE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs text-slate-400">
            Annual base salary before tax ({currency})
            <input
              inputMode="numeric"
              value={base ? base.toLocaleString("en-US") : ""}
              onChange={(e) => setBaseSalary(e.target.value)}
              className="mt-1 w-full bg-slate-900 border border-dark-border rounded-lg px-3 py-2 text-sm text-slate-200"
            />
          </label>
          {looksTooLow && (
            <p className="text-yellow-400 text-xs -mt-1">
              That looks low for an annual salary in {currency}.
              {currency === "KRW" && (
                <>
                  {" "}Did you mean {formatMoney(base * 10_000, currencySymbol)} (entered in 만원)?{" "}
                  <button
                    type="button"
                    className="underline"
                    onClick={() => setBaseSalary(String(base * 10_000))}
                  >
                    Use that
                  </button>
                </>
              )}
            </p>
          )}

          <label className="text-xs text-slate-400">
            Total compensation incl. bonus and stock (optional)
            <input
              inputMode="numeric"
              value={total ? total.toLocaleString("en-US") : ""}
              onChange={(e) => setTotalComp(e.target.value)}
              className="mt-1 w-full bg-slate-900 border border-dark-border rounded-lg px-3 py-2 text-sm text-slate-200"
            />
          </label>

          <label className="text-xs text-slate-400">
            Type of company (optional)
            <select
              value={companyType}
              onChange={(e) => setCompanyType(e.target.value as CompanyType)}
              className="mt-1 w-full bg-slate-900 border border-dark-border rounded-lg px-3 py-2 text-sm text-slate-200"
            >
              <option value="">Prefer not to say</option>
              {COMPANY_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs text-slate-400">
            Company size (optional)
            <select
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value as CompanySizeBand)}
              className="mt-1 w-full bg-slate-900 border border-dark-border rounded-lg px-3 py-2 text-sm text-slate-200"
            >
              <option value="">Prefer not to say</option>
              {COMPANY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-start gap-2 text-xs text-slate-400">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I agree that my report is used only in anonymous statistics. We never store your name, email,
              employer or IP address, and individual reports are never shown.
            </span>
          </label>

          {phase === "error" && (
            <p className="text-red-400 text-xs" role="alert">
              {message || "Something went wrong. Please try again in a moment."}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              canSubmit ? "bg-emerald-600 hover:bg-emerald-500 text-white" : "bg-slate-700 text-slate-400 cursor-not-allowed"
            }`}
          >
            {phase === "sending" ? "Sending…" : "Submit anonymously"}
          </button>
        </form>
      )}
    </div>
  );
}
