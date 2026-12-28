import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import ReportSalaryPicker from "@/components/ReportSalaryPicker";
import { buildReportMeta } from "@/lib/report-meta";

const URL = "https://amipaidfairly.com/ko/report-salary";
const EN = "https://amipaidfairly.com/report-salary";
const title = "내 연봉 익명 제보 — 30초면 끝나요";
const description =
  "직업, 경력, 연봉만 고르면 끝. 이름과 회사명은 묻지 않고, 5건이 모이면 직업·나라별 실제 연봉 중앙값을 공개해요.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: { canonical: URL, languages: { en: EN, ko: URL, "x-default": EN } },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", type: "website", locale: "ko_KR" },
  twitter: { card: "summary_large_image", title, description },
};

const ENABLED = process.env.NEXT_PUBLIC_SALARY_SUBMISSIONS === "on";

export default function KoReportSalaryPage() {
  const { occupations, countries } = buildReportMeta("ko");
  return keepNumbers(
    <main className="max-w-xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/ko" className="hover:text-slate-300">홈</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">연봉 제보</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight text-slate-50">
        내 연봉, <span className="bg-gradient-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent">익명으로</span> 알려 주세요
      </h1>
      <p className="mt-3 mb-8 text-slate-400 leading-relaxed">
        사이트의 연봉은 공공 통계로 만든 추정치예요. 실제 받는 돈이 모이면 직업·나라별로 진짜 분포를 보여 줄 수 있어요. 경력이랑 연봉만
        고르면 30초면 끝나요.
      </p>
      {ENABLED ? (
        <ReportSalaryPicker locale="ko" occupations={occupations} countries={countries} defaultCountry="KR" />
      ) : (
        <p className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-sm text-slate-400">곧 열려요.</p>
      )}
      <section className="mt-10 space-y-3 text-sm leading-relaxed text-slate-400">
        <h2 className="text-base font-bold text-slate-100">어떻게 쓰이나요?</h2>
        <p>
          제보는 직업·나라·경력 칸별로 묶어서 중앙값과 25%·75% 구간만 보여 줘요. 한 칸에 승인된 제보가 5건 넘게 모여야 공개되고, 개별
          제보는 어디에도 나오지 않아요.
        </p>
        <p>
          이름, 이메일, 회사명은 묻지 않고, 제보에 IP 주소를 남기지 않아요. 같은 날 여러 번 넣는 걸 막으려고 IP를 되돌릴 수 없게 바꾼 값만
          저장합니다. 제보는 3년 뒤에 지우고, 처음에는 사람이 하나씩 확인한 뒤 반영해요. 자세한 내용은{" "}
          <Link href="/ko/privacy#salary-reports" className="underline hover:text-slate-200">개인정보처리방침</Link>에 있어요.
        </p>
      </section>
    </main>
  );
}
