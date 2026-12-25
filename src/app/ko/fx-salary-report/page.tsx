import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import FxSalaryTable from "@/components/FxSalaryTable";
import { buildFxReport, currencyMoves } from "@/lib/fx-report";
import { ECB_PAGE } from "@/lib/fx";
import { getCountry } from "@/lib/data-loader";

export const revalidate = 86400; // 하루 한 번 ECB 환율을 다시 받아 온다

const URL = "https://amipaidfairly.com/ko/fx-salary-report";
const title = "이번 달 환율로 본 해외 연봉 — 원화 환산 월간 리포트";
const description =
  "유럽중앙은행 기준환율 월평균으로 39개국 직업별 연봉을 원화로 바꿔 지난달과 비교해요. 엔화·달러·유로가 움직이면 해외 연봉의 원화 가치가 얼마나 바뀌는지 매달 갱신합니다.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: {
    canonical: URL,
    languages: { en: "https://amipaidfairly.com/fx-salary-report", ko: URL, "x-default": "https://amipaidfairly.com/fx-salary-report" },
  },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", type: "website", locale: "ko_KR" },
  twitter: { card: "summary_large_image", title, description },
};

const CARDS: [string, number, string][] = [
  ["USD", 1, "1달러"],
  ["JPY", 100, "100엔"],
  ["EUR", 1, "1유로"],
  ["GBP", 1, "1파운드"],
  ["CNY", 1, "1위안"],
  ["SGD", 1, "1싱가포르달러"],
  ["AUD", 1, "1호주달러"],
  ["CAD", 1, "1캐나다달러"],
];

const monthName = (key: string) => `${Number(key.slice(5, 7))}월`;
const pct = (v: number) => `${v > 0 ? "+" : ""}${(v * 100).toFixed(1)}%`;
const won = (v: number) => `${v >= 100 ? Math.round(v).toLocaleString("ko-KR") : v.toFixed(1)}원`;

export default async function KoFxReportPage() {
  const rep = await buildFxReport("ko");
  const partial = rep.fx.asOf.startsWith(rep.nowKey);
  const nowLabel = partial ? `${monthName(rep.nowKey)} 1~${Number(rep.fx.asOf.slice(8, 10))}일` : monthName(rep.nowKey);
  const prevLabel = monthName(rep.prevKey);
  const byCur = new Map(rep.rows.map((r) => [r.currency, r]));
  const moves = currencyMoves(rep.rows, "KRW");
  const up = moves.filter((m) => m.change > 0.0005).slice(0, 3);
  const down = moves.filter((m) => m.change < -0.0005).slice(-3).reverse();
  const weaker = moves.filter((m) => m.change < -0.0005).length;
  const jp = byCur.get("JPY");
  const jpChange = jp ? jp.now / jp.prev - 1 : 0;
  const usd = byCur.get("USD");
  const siteKRW = getCountry("KR")!.exchangeRate;
  const siteJPY = getCountry("JP")!.exchangeRate;
  const marketJPY = usd && jp ? usd.now / jp.now : null; // 1달러 = ?엔
  const names = (m: (typeof moves)[number]) =>
    m.countries.length > 3 ? `${m.countries.slice(0, 3).map((c) => c.name).join("·")} 등` : m.countries.map((c) => c.name).join("·");

  return keepNumbers(
    <main className="max-w-4xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/ko" className="hover:text-slate-300">홈</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">환율로 본 해외 연봉</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-3">이번 달 환율로 본 해외 연봉</h1>
      <p className="text-slate-400 leading-relaxed mb-2">
        해외 연봉은 현지 통화로 정해지니까, 환율이 움직이면 원화로 바꾼 값도 매달 달라져요. 유럽중앙은행 기준환율 월평균으로 {nowLabel}과{" "}
        {prevLabel}을 비교했어요.
      </p>
      <p className="text-xs text-slate-500 mb-8">
        기준일 {rep.fx.asOf} · {rep.fx.live ? "하루 한 번 자동 갱신" : "저장된 환율 사용 중"}
      </p>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 mb-8 space-y-3 text-slate-300 leading-relaxed">
        <h2 className="text-lg font-bold text-slate-100">{nowLabel} 요약</h2>
        <p>
          {prevLabel}과 비교하면 {moves.length}개 통화 중 {weaker}개가 원화 대비 약해졌어요.{" "}
          {weaker > moves.length / 2
            ? "원화가 강해져서, 해외 연봉을 원화로 바꾼 값은 대부분 줄었어요."
            : "원화가 약해져서, 해외 연봉을 원화로 바꾼 값은 대부분 늘었어요."}
        </p>
        {up.length > 0 && (
          <p>
            원화 대비 오른 통화는 {up.map((m) => `${m.currency}(${pct(m.change)})`).join(", ")}이에요. {names(up[0])} 연봉은 원화로 바꾸면 그만큼
            늘어난 셈이에요.
          </p>
        )}
        {down.length > 0 && (
          <p>
            가장 많이 내린 통화는 {down.map((m) => `${m.currency}(${pct(m.change)})`).join(", ")}이고, {names(down[0])} 연봉의 원화 가치가 그만큼
            줄었어요.
          </p>
        )}
        {jp && (
          <p>
            엔화는 {prevLabel}보다 {Math.abs(jpChange * 100).toFixed(1)}% {jpChange < 0 ? "약해져서" : "강해져서"}, 100엔이 {won(jp.now * 100)}이에요.
            일본 연봉을 원화로 바꾸면 그만큼 {jpChange < 0 ? "줄어요" : "늘어요"}.
          </p>
        )}
      </section>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
        {CARDS.map(([cur, unit, label]) => {
          const r = byCur.get(cur);
          if (!r) return null;
          const ch = r.now / r.prev - 1;
          return (
            <div key={cur} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <p className="text-xs text-slate-400">{label}</p>
              <p className="text-lg font-bold text-white tabular-nums">{won(r.now * unit)}</p>
              <p className={`text-xs tabular-nums ${ch > 0 ? "text-emerald-400" : ch < 0 ? "text-rose-400" : "text-slate-400"}`}>
                {prevLabel} 대비 {pct(ch)}
              </p>
            </div>
          );
        })}
      </div>

      <h2 className="text-xl font-bold text-slate-100 mb-2">직업별 해외 연봉, 원화로 얼마?</h2>
      <p className="text-sm text-slate-400 mb-4">
        나라별 연봉 추정치(현지 통화)를 {nowLabel} 평균 환율로 원화로 바꿨어요. 마지막 열은 환율 변화만으로 생긴 차이예요.
      </p>
      <FxSalaryTable locale="ko" base="KRW" rows={rep.rows} occupations={rep.occupations} nowLabel={nowLabel} prevLabel={prevLabel} />

      <section className="mt-12 text-sm text-slate-400 leading-relaxed space-y-3">
        <h2 className="text-lg font-bold text-slate-100">이렇게 계산해요</h2>
        <p>
          유럽중앙은행이 매 영업일 발표하는 유로 기준환율로 통화 간 환율을 만들고, 달마다 평균을 냈어요. 진행 중인 달은 기준일까지의 평균이에요.
          칠레·콜롬비아·코스타리카 통화는 이 자료에 없어서 뺐어요.
        </p>
        <p>
          사이트의 다른 페이지는 연봉 추정치를 만들 때 고정 환율을 써요(예: 1달러={siteKRW.toLocaleString("ko-KR")}원, {siteJPY}엔).
          {marketJPY && ` 지금 시세는 1달러=약 ${Math.round(marketJPY)}엔이라, 일본처럼 차이가 큰 나라는 이 리포트의 원화 값이 다른 페이지와 달라요.`}{" "}
          연봉 자체(현지 통화)는 같고, 환산 환율만 다릅니다.
        </p>
        <p>
          더 자세히 보려면{" "}
          <Link href="/ko/take-home-pay-calculator" className="text-emerald-400 hover:underline">실수령액 계산기</Link>나{" "}
          <Link href="/ko/savings-simulator" className="text-emerald-400 hover:underline">10년 자산 시뮬레이터</Link>를 써 보세요.
        </p>
        <h2 className="text-lg font-bold text-slate-100 pt-4">출처</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <a href={ECB_PAGE} className="text-emerald-400 hover:underline" rel="noopener">유럽중앙은행(ECB), 유로 외환 기준환율</a>
          </li>
          <li>연봉 추정치: Am I Paid Fairly 데이터셋(BLS·OECD 기준, 일부 국가는 공식 통계로 보정)</li>
        </ul>
      </section>
    </main>
  );
}
