"use client";

import { keepNumbers } from "@/lib/keep-numbers";
import { useEffect, useState, FormEvent } from "react";
import MoneyInput, { symbolPadding } from "@/components/MoneyInput";
import { trackEvent } from "@/lib/analytics";

// 익명 연봉 제보 카드. NEXT_PUBLIC_SALARY_SUBMISSIONS=on 일 때만 노출한다.
// 브라우저는 /api/submissions, /api/stats (Next.js 라우트)만 부르고, 실제 저장은 같은 서버의 Spring API가 한다.
// variant="inline": 결과 화면 안의 카드(처음엔 접혀 있음), variant="page": 제보 페이지(폼이 바로 열림)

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
type Locale = "en" | "ko";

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
  salaryLocal?: number;
  locale?: Locale;
  variant?: "inline" | "page";
}

const T = {
  en: {
    badge: "Anonymous · 30 seconds",
    title: (occ: string, country: string) => `What do ${occ}s in ${country} really earn?`,
    statsFrom: (n: number | null, cur: string) => `From ${n ?? 0} anonymous reports · base salary, ${cur}`,
    p25: "25th pct",
    median: "Median",
    p75: "75th pct",
    empty: "Real numbers appear once 5 people share theirs. Yours could be one of them.",
    trust: ["No name, email or employer asked", "Individual reports are never shown", "Reviewed before counting"],
    open: "Share my salary anonymously",
    experience: "Years of experience",
    experienceOptions: ["0–1 yrs", "2–4 yrs", "5–9 yrs", "10+ yrs"],
    base: (cur: string) => `Annual base salary before tax (${cur})`,
    tooLow: (cur: string) => `That looks low for an annual salary in ${cur}.`,
    manwon: (v: string) => `Did you mean ${v} (entered in 만원)?`,
    useThat: "Use that",
    addTotal: "+ Add total comp (bonus, stock)",
    total: "Total compensation incl. bonus and stock",
    companyType: "Type of company",
    companySize: "Company size",
    optional: "optional",
    companyTypeOptions: {
      BIG_TECH: "Big tech / platform",
      LARGE_IT_SERVICES: "Large IT services / SI",
      SMALL_IT_SERVICES: "Small IT services / agency",
      FINANCE: "Bank, insurer, fintech",
      STARTUP: "Startup",
      GLOBAL_COMPANY: "Global company (local office)",
      OTHER_IN_HOUSE: "In-house at another industry",
    } as Record<CompanyType, string>,
    companySizeOptions: ["1–49", "50–299", "300–999", "1,000+"],
    consent:
      "By submitting, you agree that we store your job, country, experience, salary and any company details you add for up to 3 years, and use them only for anonymous pay statistics. This is optional, and the rest of the site works without it.",
    policy: "Privacy policy",
    policyHref: "/privacy#salary-reports",
    more: "+ Add company details (optional)",
    submit: "Submit anonymously",
    sending: "Sending…",
    doneTitle: "Thank you!",
    approved: "Your report is in and counts toward the numbers above.",
    pending: "Your report will be added after a quick review.",
    duplicate: "You already shared a salary for this job and country today.",
    error: "Something went wrong. Please try again in a moment.",
    rateLimited: "Too many reports from this network. Please try again in an hour.",
  },
  ko: {
    badge: "익명 · 30초",
    title: (occ: string, country: string) => `${country} ${occ}, 실제로는 얼마 받을까요?`,
    statsFrom: (n: number | null, cur: string) => `익명 제보 ${n ?? 0}건 · 기본급 기준, ${cur}`,
    p25: "하위 25%",
    median: "중앙값",
    p75: "상위 25%",
    empty: "제보가 5건 모이면 실제 연봉 분포를 공개해요. 첫 다섯 명이 되어 주세요.",
    trust: ["이름·이메일·회사명은 묻지 않아요", "개별 제보는 절대 공개되지 않아요", "검수 후 통계에 반영돼요"],
    open: "내 연봉 익명으로 제보하기",
    experience: "경력",
    experienceOptions: ["0~1년", "2~4년", "5~9년", "10년+"],
    base: (cur: string) => `세전 기본 연봉 (${cur})`,
    tooLow: () => "연봉치고는 너무 적어요. 단위를 확인해 주세요.",
    manwon: (v: string) => `만원 단위로 넣으셨나요? ${v}`,
    useThat: "이걸로 바꾸기",
    addTotal: "+ 성과급·주식 포함 총보상도 입력하기",
    total: "성과급·주식 포함 총보상",
    companyType: "회사 유형",
    companySize: "회사 규모",
    optional: "선택",
    companyTypeOptions: {
      BIG_TECH: "빅테크·플랫폼",
      LARGE_IT_SERVICES: "대기업 SI",
      SMALL_IT_SERVICES: "중소 SI·에이전시",
      FINANCE: "은행·보험·핀테크",
      STARTUP: "스타트업",
      GLOBAL_COMPANY: "외국계 지사",
      OTHER_IN_HOUSE: "기타 업종 인하우스",
    } as Record<CompanyType, string>,
    companySizeOptions: ["1~49명", "50~299명", "300~999명", "1,000명 이상"],
    consent:
      "제보하기를 누르면 직업, 나라, 경력, 연봉과 선택으로 적은 회사 정보를 최대 3년 동안 저장하고 익명 연봉 통계에만 쓰는 데 동의하게 돼요. 동의하지 않아도 다른 기능은 그대로 쓸 수 있어요.",
    policy: "개인정보처리방침",
    policyHref: "/ko/privacy#salary-reports",
    more: "+ 회사 정보도 알려 주기 (선택)",
    submit: "익명으로 제보하기",
    sending: "보내는 중…",
    doneTitle: "고마워요!",
    approved: "제보가 반영됐어요. 위 통계에 함께 집계돼요.",
    pending: "간단한 검수 후 통계에 반영할게요.",
    duplicate: "오늘 이미 이 직업·국가로 제보하셨어요.",
    error: "잠시 문제가 생겼어요. 조금 뒤에 다시 시도해 주세요.",
    rateLimited: "같은 네트워크에서 제보가 너무 많아요. 1시간 뒤에 다시 시도해 주세요.",
  },
};

const EXPERIENCE_VALUES: ExperienceBand[] = ["Y0_1", "Y2_4", "Y5_9", "Y10_PLUS"];
const COMPANY_SIZE_VALUES: CompanySizeBand[] = ["S1_49", "S50_299", "S300_999", "S1000_PLUS"];
const COMPANY_TYPE_VALUES: CompanyType[] = [
  "BIG_TECH",
  "LARGE_IT_SERVICES",
  "SMALL_IT_SERVICES",
  "FINANCE",
  "STARTUP",
  "GLOBAL_COMPANY",
  "OTHER_IN_HOUSE",
];

// 이 값보다 작은 연봉은 단위를 잘못 넣었을 가능성이 높다 (현지 통화 기준)
const SUSPICIOUSLY_LOW: Record<string, number> = { KRW: 5_000_000, JPY: 1_000_000, INR: 100_000 };

type Phase = "idle" | "sending" | "approved" | "pending" | "duplicate" | "error";

function formatMoney(value: number, symbol: string) {
  return `${symbol}${Math.round(value).toLocaleString("en-US")}`;
}

function formatManwon(value: number) {
  const man = Math.round(value / 10_000);
  if (man >= 10_000) {
    const eok = Math.floor(man / 10_000);
    const rest = man % 10_000;
    return rest ? `${eok}억\u00a0${rest.toLocaleString("en-US")}만\u00a0원` : `${eok}억\u00a0원`;
  }
  return `${man.toLocaleString("en-US")}만\u00a0원`;
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
        active
          ? "border-emerald-500 bg-emerald-500/15 text-emerald-300 shadow-[0_0_0_1px_rgba(16,185,129,0.35)]"
          : "border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500"
      }`}
    >
      {children}
    </button>
  );
}

function RangeBar({ stats, symbol, t }: { stats: CellStats; symbol: string; t: (typeof T)["en"] }) {
  const p25 = stats.p25 ?? 0;
  const p75 = stats.p75 ?? 0;
  const median = stats.median ?? 0;
  // 막대 양끝을 사분위 범위보다 조금 넓게 잡아 중앙값 위치가 보이게 한다
  const span = Math.max(p75 - p25, 1);
  const lo = p25 - span * 0.5;
  const hi = p75 + span * 0.5;
  const pos = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  return (
    <div className="mt-4">
      <div className="relative h-2.5 rounded-full bg-slate-800">
        <div
          className="absolute inset-y-0 rounded-full bg-gradient-to-r from-emerald-600/70 to-sky-500/70"
          style={{ left: pos(p25), right: `calc(100% - ${pos(p75)})` }}
        />
        <div
          className="absolute -top-1 h-4.5 w-1 -translate-x-1/2 rounded-full bg-white shadow"
          style={{ left: pos(median), height: "18px" }}
        />
      </div>
      <div className="mt-3 grid grid-cols-3 text-center">
        <div>
          <p className="text-[11px] text-slate-500">{t.p25}</p>
          <p className="text-sm font-semibold text-slate-200">{formatMoney(p25, symbol)}</p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500">{t.median}</p>
          <p className="text-lg font-extrabold text-emerald-400">{formatMoney(median, symbol)}</p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500">{t.p75}</p>
          <p className="text-sm font-semibold text-slate-200">{formatMoney(p75, symbol)}</p>
        </div>
      </div>
    </div>
  );
}

export default function SalarySubmissionCard({
  occupationSlug,
  occupationTitle,
  countryCode,
  countryName,
  currency,
  currencySymbol,
  salaryLocal,
  locale = "en",
  variant = "inline",
}: Props) {
  const t = T[locale];
  const [stats, setStats] = useState<CellStats | null>(null);
  const [open, setOpen] = useState(variant === "page");
  const [experience, setExperience] = useState<ExperienceBand | "">("");
  const [baseSalary, setBaseSalary] = useState(salaryLocal ? String(Math.round(salaryLocal)) : "");
  const [totalComp, setTotalComp] = useState("");
  const [companySize, setCompanySize] = useState<CompanySizeBand | "">("");
  const [companyType, setCompanyType] = useState<CompanyType | "">("");
  const [showMore, setShowMore] = useState(false);
  const [website, setWebsite] = useState(""); // 봇 함정용 숨김 필드
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setStats(null);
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
  // 필수는 경력과 연봉 두 개뿐. 동의는 버튼 아래 안내 문구로 받는다.
  const canSubmit = Boolean(experience) && base > 0 && phase !== "sending";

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
          consent: true,
          website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 202) {
        const status = data.status === "APPROVED" ? "approved" : "pending";
        setPhase(status);
        trackEvent("submit_salary", { occupation: occupationSlug, country: countryCode, status, locale });
      } else if (res.status === 409) {
        setPhase("duplicate");
      } else {
        setPhase("error");
        if (res.status === 429) setMessage(t.rateLimited);
        else setMessage(res.status === 400 && data.message && locale === "en" ? data.message : "");
      }
    } catch {
      setPhase("error");
    }
  }

  const done = phase === "approved" || phase === "pending" || phase === "duplicate";
  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500";

  return keepNumbers(
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500/40 via-slate-700/40 to-sky-500/40 p-px">
      <div className="relative rounded-2xl bg-slate-950/95 p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {t.badge}
        </span>
        <h3 className="mt-3 text-lg font-extrabold leading-snug text-slate-50">
          {t.title(occupationTitle, countryName)}
        </h3>

        {stats?.available && stats.median !== null ? (
          <>
            <RangeBar stats={stats} symbol={currencySymbol} t={t} />
            <p className="mt-2 text-center text-[11px] text-slate-500">{t.statsFrom(stats.sampleSize, stats.currency)}</p>
          </>
        ) : (
          <div className="mt-3 flex items-center gap-3">
            <div className="flex gap-1" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="h-2 w-5 rounded-full bg-slate-800 ring-1 ring-slate-700" />
              ))}
            </div>
            <p className="text-xs leading-relaxed text-slate-400">{t.empty}</p>
          </div>
        )}

        {done ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4" role="status">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
            <div>
              <p className="font-bold text-emerald-300">{phase === "duplicate" ? "🙌" : t.doneTitle}</p>
              <p className="mt-0.5 text-sm text-slate-300">
                {phase === "approved" && t.approved}
                {phase === "pending" && t.pending}
                {phase === "duplicate" && t.duplicate}
              </p>
            </div>
          </div>
        ) : !open ? (
          <>
            <ul className="mt-4 space-y-1.5">
              {t.trust.map((line) => (
                <li key={line} className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="text-emerald-400">✓</span>
                  {line}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                trackEvent("open_salary_report", { occupation: occupationSlug, country: countryCode, locale });
              }}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/40 transition-transform hover:scale-[1.01] active:scale-[0.99]"
            >
              {t.open}
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-5">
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

            <fieldset>
              <legend className="text-xs font-semibold text-slate-300">{t.experience}</legend>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {EXPERIENCE_VALUES.map((v, i) => (
                  <Chip key={v} active={experience === v} onClick={() => setExperience(v)}>
                    {t.experienceOptions[i]}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <div>
              <label className="text-xs font-semibold text-slate-300" htmlFor={`base-${occupationSlug}`}>
                {t.base(currency)}
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 mt-[3px] -translate-y-1/2 text-sm text-slate-500">
                  {currencySymbol}
                </span>
                <MoneyInput
                  id={`base-${occupationSlug}`}
                  placeholder={currency === "KRW" ? "50,000,000" : "60,000"}
                  value={base}
                  onValueChange={(n) => setBaseSalary(n ? String(n) : "")}
                  style={{ paddingLeft: symbolPadding(currencySymbol, 14) }}
                  className={inputClass}
                />
              </div>
              {currency === "KRW" && base >= lowThreshold && (
                <p className="mt-1.5 text-xs text-slate-500">= {formatManwon(base)}</p>
              )}
              {looksTooLow && (
                <p className="mt-1.5 text-xs text-amber-400">
                  {t.tooLow(currency)}
                  {currency === "KRW" && (
                    <>
                      {" "}
                      {t.manwon(locale === "ko" ? formatManwon(base * 10_000) : formatMoney(base * 10_000, currencySymbol))}{" "}
                      <button type="button" className="font-semibold underline" onClick={() => setBaseSalary(String(base * 10_000))}>
                        {t.useThat}
                      </button>
                    </>
                  )}
                </p>
              )}
            </div>

            {!showMore ? (
              <button
                type="button"
                onClick={() => setShowMore(true)}
                className="-mt-2 self-start text-xs font-medium text-slate-400 hover:text-emerald-300"
              >
                {t.more}
              </button>
            ) : (
              <div className="flex flex-col gap-5 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <fieldset>
                <legend className="text-xs font-semibold text-slate-300">
                  {t.companyType} <span className="font-normal text-slate-500">({t.optional})</span>
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {COMPANY_TYPE_VALUES.map((v) => (
                    <Chip key={v} active={companyType === v} onClick={() => setCompanyType(companyType === v ? "" : v)}>
                      {t.companyTypeOptions[v]}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-xs font-semibold text-slate-300">
                  {t.companySize} <span className="font-normal text-slate-500">({t.optional})</span>
                </legend>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {COMPANY_SIZE_VALUES.map((v, i) => (
                    <Chip key={v} active={companySize === v} onClick={() => setCompanySize(companySize === v ? "" : v)}>
                      {t.companySizeOptions[i]}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <label className="block text-xs font-semibold text-slate-300">
                {t.total} <span className="font-normal text-slate-500">({t.optional})</span>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 mt-[3px] -translate-y-1/2 text-sm font-normal text-slate-500">
                    {currencySymbol}
                  </span>
                  <MoneyInput
                    value={total ?? 0}
                    onValueChange={(n) => setTotalComp(n ? String(n) : "")}
                    style={{ paddingLeft: symbolPadding(currencySymbol, 14) }}
                    className={`${inputClass} font-normal`}
                  />
                </div>
              </label>
              </div>
            )}

            {phase === "error" && (
              <p className="text-xs text-red-400" role="alert">
                {message || t.error}
              </p>
            )}

            <p className="text-xs leading-relaxed text-slate-400">
              {t.consent}{" "}
              <a href={t.policyHref} target="_blank" rel="noopener" className="underline hover:text-slate-200">
                {t.policy}
              </a>
            </p>

            <button
              type="submit"
              disabled={!canSubmit}
              className={`w-full rounded-xl py-3 text-sm font-bold transition-all ${
                canSubmit
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-900/40 hover:scale-[1.01]"
                  : "cursor-not-allowed bg-slate-800 text-slate-500"
              }`}
            >
              {phase === "sending" ? t.sending : t.submit}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
