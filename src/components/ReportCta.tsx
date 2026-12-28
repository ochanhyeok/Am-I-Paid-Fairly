import Link from "next/link";

// 연봉 제보 페이지로 보내는 배너. 제보 기능이 꺼져 있으면 아무것도 그리지 않는다.
const ENABLED = process.env.NEXT_PUBLIC_SALARY_SUBMISSIONS === "on";

export default function ReportCta({
  locale,
  job,
  country,
  className = "",
}: {
  locale: "en" | "ko";
  job?: string;
  country?: string;
  className?: string;
}) {
  if (!ENABLED) return null;
  const q = new URLSearchParams();
  if (job) q.set("job", job);
  if (country) q.set("country", country);
  const base = locale === "ko" ? "/ko/report-salary" : "/report-salary";
  const href = q.toString() ? `${base}?${q.toString()}` : base;
  const title = locale === "ko" ? "내 연봉 익명으로 제보하기" : "Add your salary, anonymously";
  const sub =
    locale === "ko"
      ? "경력과 연봉만 넣으면 30초면 끝나요. 5건이 모이면 제보로 만든 중앙값을 공개해요."
      : "Experience and salary, 30 seconds. We publish real medians once 5 people report.";
  return (
    <Link
      href={href}
      className={`group block rounded-2xl bg-gradient-to-r from-emerald-500/50 to-sky-500/50 p-px transition-transform hover:scale-[1.01] ${className}`}
    >
      <span className="flex items-center gap-4 rounded-2xl bg-slate-950/95 px-5 py-4">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-lg"
        >
          🔒
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className="block font-bold text-slate-50">{title}</span>
          <span className="mt-0.5 block text-xs text-slate-400">{sub}</span>
        </span>
        <span className="text-emerald-400 transition-transform group-hover:translate-x-1">→</span>
      </span>
    </Link>
  );
}
