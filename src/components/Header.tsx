import Link from "next/link";
import LangToggle from "@/components/LangToggle";

export default function Header() {
  return (
    <header className="border-b border-dark-border bg-slate-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <span className="text-lg font-extrabold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            AIPF
          </span>
          <span className="text-slate-400 text-sm font-medium hidden sm:inline group-hover:text-slate-200 transition-colors">
            Am I Paid Fairly?
          </span>
        </Link>

        <nav className="-mr-4 ml-3 flex min-w-0 items-center gap-0.5 overflow-x-auto whitespace-nowrap pr-4 text-xs sm:mr-0 sm:gap-1 sm:pr-0 sm:text-sm [scrollbar-width:none]">
          {process.env.NEXT_PUBLIC_SALARY_SUBMISSIONS === "on" && (
            <Link
              href="/report-salary"
              className="shrink-0 px-2 sm:px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 font-semibold transition-colors"
            >
              Share salary
            </Link>
          )}
          <Link
            href="/browse"
            className="shrink-0 px-2 sm:px-3 py-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Jobs
          </Link>
          <Link
            href="/countries"
            className="shrink-0 px-2 sm:px-3 py-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Countries
          </Link>
          <Link
            href="/cities"
            className="shrink-0 px-2 sm:px-3 py-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Cities
          </Link>
          <Link
            href="/relocate"
            className="shrink-0 px-2 sm:px-3 py-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Relocate
          </Link>
          <Link
            href="/top-paying-jobs"
            className="shrink-0 px-2 sm:px-3 py-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Rankings
          </Link>
          <Link
            href="/blog"
            className="shrink-0 px-2 sm:px-3 py-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Blog
          </Link>
          <Link
            href="/about"
            className="shrink-0 px-2 sm:px-3 py-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            About
          </Link>
          <LangToggle />
        </nav>
      </div>
    </header>
  );
}
