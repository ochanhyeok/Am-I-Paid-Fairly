"use client";

import { useState } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";

export interface QuizCountry {
  code: string;
  name: string;
  flag: string;
}
export interface QuizOccupation {
  slug: string;
  name: string;
  salaries: Record<string, number>; // USD
}

interface Props {
  locale: "en" | "ko";
  countries: QuizCountry[];
  occupations: QuizOccupation[];
  salaryPath: string; // "/salary" 또는 "/ko/salary"
  siteUrl: string;
}

interface Question {
  occ: QuizOccupation;
  a: QuizCountry;
  b: QuizCountry;
}

const ROUNDS = 10;

const T = {
  en: {
    start: "Start the quiz",
    intro: "10 rounds. Each round shows a job and two countries: pick the one where it pays more (gross salary in US dollars).",
    round: (n: number) => `Round ${n} of ${ROUNDS}`,
    question: (job: string) => `Where does ${/^(?!U[XI]\b)[AEIOU]/.test(job) ? "an" : "a"} ${job} earn more?`,
    correct: "Correct!",
    wrong: "Not this time.",
    next: "Next",
    finish: "See my score",
    score: (s: number) => `You scored ${s} / ${ROUNDS}`,
    verdict: (s: number) =>
      s >= 9 ? "Global pay expert." : s >= 7 ? "You know your salaries." : s >= 5 ? "Not bad: the world is full of surprises." : "The world pays differently than you think.",
    again: "Play again",
    share: "Share my score",
    copied: "Copied to clipboard",
    shareText: (s: number) => `I scored ${s}/${ROUNDS} on the "Which country pays more?" salary quiz.`,
    see: "See all 42 countries",
  },
  ko: {
    start: "퀴즈 시작",
    intro: "총 10라운드. 직업 하나와 두 나라가 나오면, 그 직업의 연봉이 더 높은 나라를 고르세요(세전 연봉, 미국 달러 기준).",
    round: (n: number) => `${ROUNDS}라운드 중 ${n}라운드`,
    question: (job: string) => `${job} 연봉, 어느 나라가 더 높을까?`,
    correct: "정답!",
    wrong: "아쉽네요.",
    next: "다음",
    finish: "점수 보기",
    score: (s: number) => `${ROUNDS}문제 중 ${s}개 정답`,
    verdict: (s: number) =>
      s >= 9 ? "세계 연봉 전문가네요." : s >= 7 ? "연봉 감각이 좋습니다." : s >= 5 ? "나쁘지 않아요. 세상엔 의외의 결과가 많죠." : "세계 연봉은 생각과 꽤 다르네요.",
    again: "다시 하기",
    share: "점수 공유하기",
    copied: "클립보드에 복사했어요",
    shareText: (s: number) => `'어느 나라가 더 줄까?' 연봉 퀴즈에서 ${ROUNDS}문제 중 ${s}개 맞혔어요.`,
    see: "42개국 전체 보기",
  },
};

function pick<X>(arr: X[]): X {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeQuestions(countries: QuizCountry[], occupations: QuizOccupation[]): Question[] {
  const qs: Question[] = [];
  let guard = 0;
  while (qs.length < ROUNDS && guard++ < 1000) {
    const occ = pick(occupations);
    const a = pick(countries);
    const b = pick(countries);
    if (a.code === b.code) continue;
    const va = occ.salaries[a.code];
    const vb = occ.salaries[b.code];
    if (!va || !vb) continue;
    const ratio = Math.max(va, vb) / Math.min(va, vb);
    if (ratio < 1.12) continue; // 너무 비슷한 쌍은 제외
    if (qs.some((q) => q.occ.slug === occ.slug)) continue;
    qs.push({ occ, a, b });
  }
  return qs;
}

const usd = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;

export default function SalaryQuiz({ locale, countries, occupations, salaryPath, siteUrl }: Props) {
  const t = T[locale];
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  function start() {
    setQuestions(makeQuestions(countries, occupations));
    setIndex(0);
    setAnswer(null);
    setScore(0);
    setDone(false);
    setCopied(false);
    trackEvent("quiz_start", { locale });
  }

  async function share() {
    const text = `${t.shareText(score)} ${siteUrl}`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      }
      trackEvent("quiz_share", { score });
    } catch {
      /* 공유 취소는 무시 */
    }
  }

  if (!questions) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center">
        <p className="text-slate-300 mb-5">{t.intro}</p>
        <button onClick={start} className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-xl">
          {t.start}
        </button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center space-y-4">
        <p className="text-4xl font-extrabold text-white">{t.score(score)}</p>
        <p className="text-slate-300">{t.verdict(score)}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={share} className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5 py-2.5 rounded-xl">
            {t.share}
          </button>
          <button onClick={start} className="border border-slate-600 hover:border-slate-400 text-slate-200 px-5 py-2.5 rounded-xl">
            {t.again}
          </button>
        </div>
        {copied && <p className="text-xs text-emerald-400">{t.copied}</p>}
      </div>
    );
  }

  const q = questions[index];
  const va = q.occ.salaries[q.a.code];
  const vb = q.occ.salaries[q.b.code];
  const right = va > vb ? q.a.code : q.b.code;

  function choose(code: string) {
    if (answer) return;
    setAnswer(code);
    if (code === right) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 >= questions!.length) {
      setDone(true);
      trackEvent("quiz_complete", { score });
    } else {
      setIndex(index + 1);
      setAnswer(null);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5">
      <div className="flex justify-between text-xs text-slate-500">
        <span>{t.round(index + 1)}</span>
        <span>
          {score} / {index + (answer ? 1 : 0)}
        </span>
      </div>
      <p className="text-xl font-bold text-slate-100">{t.question(q.occ.name)}</p>
      <div className="grid grid-cols-2 gap-3">
        {[q.a, q.b].map((c) => {
          const v = c.code === q.a.code ? va : vb;
          const state = !answer ? "" : c.code === right ? "border-emerald-500 bg-emerald-950/40" : c.code === answer ? "border-rose-500 bg-rose-950/30" : "opacity-60";
          return (
            <button
              key={c.code}
              onClick={() => choose(c.code)}
              disabled={!!answer}
              className={`rounded-xl border border-slate-700 p-4 text-center transition-colors hover:border-slate-500 ${state}`}
            >
              <span className="block text-3xl">{c.flag}</span>
              <span className="block text-slate-100 font-semibold mt-1">{c.name}</span>
              {answer && <span className="block text-sm text-slate-300 mt-1 tabular-nums">{usd(v)}</span>}
            </button>
          );
        })}
      </div>
      {answer && (
        <div className="flex items-center justify-between gap-3">
          <p className={answer === right ? "text-emerald-400 font-semibold" : "text-rose-400 font-semibold"}>
            {answer === right ? t.correct : t.wrong}{" "}
            <Link href={`${salaryPath}/${q.occ.slug}`} className="text-xs text-slate-400 underline font-normal">
              {t.see}
            </Link>
          </p>
          <button onClick={next} className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-2 rounded-lg shrink-0">
            {index + 1 >= questions.length ? t.finish : t.next}
          </button>
        </div>
      )}
    </div>
  );
}
