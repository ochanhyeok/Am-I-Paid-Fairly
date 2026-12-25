import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import SalaryQuiz from "@/components/SalaryQuiz";
import { buildQuizData } from "@/lib/quiz-data";
import { SITE } from "@/i18n/ko";

const URL = `${SITE}/ko/salary-quiz`;
const title = "어느 나라가 더 줄까? 세계 연봉 퀴즈";
const description = "직업 하나, 나라 둘. 연봉이 더 높은 나라를 맞혀 보세요. 10문제로 알아보는 나의 세계 연봉 감각.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: { canonical: URL, languages: { en: `${SITE}/salary-quiz`, ko: URL, "x-default": `${SITE}/salary-quiz` } },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", locale: "ko_KR", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function KoSalaryQuizPage() {
  const { countries, occupations } = buildQuizData("ko");
  return keepNumbers(
    <main className="max-w-2xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/ko" className="hover:text-slate-300">홈</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">연봉 퀴즈</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-3">어느 나라가 더 줄까?</h1>
      <p className="text-slate-400 mb-8">세계 직업별 연봉, 얼마나 알고 있나요? 정답은 이 사이트의 42개국 연봉 추정치 기준입니다.</p>
      <SalaryQuiz locale="ko" countries={countries} occupations={occupations} salaryPath="/ko/salary" siteUrl={URL} />
      <p className="text-xs text-slate-500 mt-6">
        연봉은 시장 환율로 환산한 세전 연봉 추정치(미국 달러)입니다.{" "}
        <Link href="/ko/about" className="underline">추정 방법 보기</Link>
      </p>
    </main>
  );
}
