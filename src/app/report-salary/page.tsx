import type { Metadata } from "next";
import Link from "next/link";
import ReportSalaryPicker from "@/components/ReportSalaryPicker";
import { buildReportMeta } from "@/lib/report-meta";

const URL = "https://amipaidfairly.com/report-salary";
const KO = "https://amipaidfairly.com/ko/report-salary";
const title = "Share your salary anonymously in 30 seconds";
const description =
  "Pick your job, experience and salary. No name, employer or IP is stored. Once 5 people report, we publish the real median for that job and country.";

export const metadata: Metadata = {
  title: `${title} | Am I Paid Fairly?`,
  description,
  alternates: { canonical: URL, languages: { en: URL, ko: KO, "x-default": URL } },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

const ENABLED = process.env.NEXT_PUBLIC_SALARY_SUBMISSIONS === "on";

export default function ReportSalaryPage() {
  const { occupations, countries } = buildReportMeta("en");
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 px-4 py-10">
      <div className="max-w-xl mx-auto">
        <nav className="text-sm text-slate-500 mb-6">
          <Link href="/" className="hover:text-slate-300">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-slate-300">Share your salary</span>
        </nav>
        <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight text-slate-50">
          Share your salary,{" "}
          <span className="bg-gradient-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent">anonymously</span>
        </h1>
        <p className="mt-3 mb-8 text-slate-400 leading-relaxed">
          The salaries on this site are estimates built from public statistics. Real reports let us show what people actually earn, by job and
          country. Experience and salary are all we need.
        </p>
        {ENABLED ? (
          <ReportSalaryPicker locale="en" occupations={occupations} countries={countries} defaultCountry="US" />
        ) : (
          <p className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-sm text-slate-400">Opening soon.</p>
        )}
        <section className="mt-10 space-y-3 text-sm leading-relaxed text-slate-400">
          <h2 className="text-base font-bold text-slate-100">How reports are used</h2>
          <p>
            Reports are grouped by job, country and experience. We only show the median and the 25th to 75th percentile range, and only once a
            group has at least 5 approved reports. Individual reports are never shown.
          </p>
          <p>
            We don&apos;t store your name, email, employer or IP address. To stop repeat submissions, a one-way hash of your IP is compared for
            that day only. Every report is reviewed by a person before it counts.
          </p>
        </section>
      </div>
    </main>
  );
}
