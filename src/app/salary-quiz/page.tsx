import type { Metadata } from "next";
import Link from "next/link";
import SalaryQuiz from "@/components/SalaryQuiz";
import { buildQuizData } from "@/lib/quiz-data";

const URL = "https://amipaidfairly.com/salary-quiz";
const title = "Which Country Pays More? The Global Salary Quiz";
const description = "Ten rounds, two countries, one job. Guess where it pays more and see how well you know salaries around the world.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: { canonical: URL, languages: { en: URL, ko: "https://amipaidfairly.com/ko/salary-quiz", "x-default": URL } },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function SalaryQuizPage() {
  const { countries, occupations } = buildQuizData("en");
  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/" className="hover:text-slate-300">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">Salary quiz</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-3">Which Country Pays More?</h1>
      <p className="text-slate-400 mb-8">How well do you know what jobs pay around the world? Answers use our salary estimates for 42 countries.</p>
      <SalaryQuiz locale="en" countries={countries} occupations={occupations} salaryPath="/salary" siteUrl={URL} />
      <p className="text-xs text-slate-500 mt-6">
        Salaries are our gross annual estimates in US dollars at market exchange rates. See{" "}
        <Link href="/about" className="underline">how we estimate them</Link>.
      </p>
    </main>
  );
}
