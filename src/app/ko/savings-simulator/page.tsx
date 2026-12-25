import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import SavingsSimulator from "@/components/SavingsSimulator";
import { buildSavingsMeta } from "@/lib/savings-meta";
import { TAX_SOURCES } from "@/lib/tax";

const URL = "https://amipaidfairly.com/ko/savings-simulator";
const title = "10년 자산 시뮬레이터 — 해외 취업하면 10년 뒤 얼마 모을까";
const description =
  "직업, 연봉, 생활비를 넣으면 한국·미국·일본·독일·영국·싱가포르·호주에서 10년 동안 얼마를 모을 수 있는지 2026년 세법과 물가를 반영해 비교해 드려요.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: {
    canonical: URL,
    languages: { en: "https://amipaidfairly.com/savings-simulator", ko: URL, "x-default": "https://amipaidfairly.com/savings-simulator" },
  },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", type: "website", locale: "ko_KR" },
  twitter: { card: "summary_large_image", title, description },
};

export default function KoSavingsSimulatorPage() {
  const { countries, occupations } = buildSavingsMeta("ko");
  return keepNumbers(
    <main className="max-w-4xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/ko" className="hover:text-slate-300">홈</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">10년 자산 시뮬레이터</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-3">10년 자산 시뮬레이터</h1>
      <p className="text-slate-400 leading-relaxed mb-8">
        연봉이 높아도 매달 남는 돈이 적으면 의미가 없어요. 직업과 지금 연봉, 생활비를 넣으면 7개국에서 세금과 생활비를 빼고 10년 뒤 얼마가
        모이는지 보여 드려요. 숫자를 바꿔 가며 내 상황에 맞춰 보세요.
      </p>
      <SavingsSimulator locale="ko" countries={countries} occupations={occupations} />

      <section className="mt-12 text-sm text-slate-400 leading-relaxed space-y-3">
        <h2 className="text-lg font-bold text-slate-100">이렇게 계산해요</h2>
        <p>
          해마다 세전 연봉에{" "}
          <Link href="/ko/take-home-pay-calculator" className="text-emerald-400 hover:underline">실수령액 계산기</Link>와 같은 2026년 세금
          엔진으로 소득세와 근로자 부담 사회보험료를 적용하고, 12개월 치 생활비를 뺀 나머지를 저축해요. 저축한 돈은 입력한 수익률만큼 불어나요.
          모든 금액은 오늘 돈 가치 기준이라, 연봉 인상률과 수익률은 물가 상승분을 뺀 값으로 넣으면 돼요.
        </p>
        <p>
          해외 연봉은 나라별 직업 연봉 추정치를 써요. &quot;지금 위치 유지&quot;를 고르면, 지금 한국 평균보다 10% 더 받는 사람은 해외에서도 현지
          평균보다 10% 더 받는다고 봐요. &quot;같은 연봉 그대로&quot;는 원격 근무처럼 지금 연봉을 사이트 환율로 바꿔 그대로 받는 경우예요.
        </p>
        <p>
          해외 생활비는 지금 생활비에 빅맥 가격 비율을 곱해서 나라별 물가를 반영해요. 생활비 지수가 아니라 거친 물가 수준이라, 샌프란시스코·런던·싱가포르
          같은 도시의 비싼 월세는 다 담기지 않고, 미국 건강보험료도 빠져 있어요. 내 통장 잔고를 예측하는 숫자라기보다 나라끼리 비교하는 숫자로
          봐 주세요.
        </p>
        <p>부양가족 없는 1인, 근로소득만 있는 경우를 가정해요. 연봉은 추정치이고, 방법은 소개 페이지에 정리해 뒀어요.</p>
        <h2 className="text-lg font-bold text-slate-100 pt-4">출처</h2>
        <ul className="list-disc pl-5 space-y-1">
          {TAX_SOURCES.map((s) => (
            <li key={s.ko}>{s.ko}</li>
          ))}
          <li>연봉 추정치: Am I Paid Fairly 데이터셋(BLS·OECD 기준, 일부 국가는 공식 통계로 보정)</li>
          <li>물가 수준: 사이트 전체에서 쓰는 빅맥 가격</li>
        </ul>
      </section>
    </main>
  );
}
