import Link from "next/link";
import LangToggle from "@/components/LangToggle";

const NAV: [string, string][] = [
  ["직업별 연봉", "/ko/salary/software-engineer"],
  ["실수령 계산기", "/ko/take-home-pay-calculator"],
  ["10년 자산", "/ko/savings-simulator"],
  ["환율 리포트", "/ko/fx-salary-report"],
  ["국가", "/ko/countries"],
  ["비자 기준", "/ko/visa-salary-thresholds"],
  ["블로그", "/ko/blog"],
];

export default function KoHeader() {
  return (
    <header className="break-keep border-b border-dark-border bg-slate-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/ko" className="flex items-center gap-2 group shrink-0">
          <span className="text-lg font-extrabold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            AIPF
          </span>
          <span className="text-slate-400 text-sm font-medium hidden sm:inline group-hover:text-slate-200 transition-colors">
            내 연봉, 42개국과 비교하면?
          </span>
        </Link>
        <nav className="-mr-4 ml-3 flex min-w-0 items-center gap-0.5 overflow-x-auto whitespace-nowrap pr-4 text-xs sm:mr-0 sm:gap-1 sm:pr-0 sm:text-sm [scrollbar-width:none]">
          {process.env.NEXT_PUBLIC_SALARY_SUBMISSIONS === "on" && (
            <Link
              href="/ko/report-salary"
              className="shrink-0 px-2 sm:px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 font-semibold transition-colors"
            >
              연봉 제보
            </Link>
          )}
          {NAV.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="shrink-0 px-2 sm:px-3 py-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
            >
              {label}
            </Link>
          ))}
          <LangToggle />
        </nav>
      </div>
    </header>
  );
}
