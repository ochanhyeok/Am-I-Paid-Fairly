"use client";

import { useEffect, useMemo, useState } from "react";
import MoneyInput from "@/components/MoneyInput";
import Link from "next/link";
import { calcTakeHome, TAX_COUNTRIES, type TaxCountry } from "@/lib/tax";
import { simulate, type SalaryMode } from "@/lib/savings";
import type { CountryMeta } from "@/components/TakeHomeCalculator";
import type { SimOccupation } from "@/lib/savings-meta";
import { trackEvent } from "@/lib/analytics";

interface Props {
  locale: "en" | "ko";
  countries: CountryMeta[];
  occupations: SimOccupation[];
}

const T = {
  en: {
    home: "Where you work now",
    job: "Occupation",
    salary: "Your gross annual salary",
    cost: "Your monthly living costs",
    costHint: "Default: half of your take-home pay. Change it to your own number.",
    raise: "Real pay rise per year",
    ret: "Real return on savings per year",
    mode: "Salary abroad",
    modeRelative: "Same position in the local market",
    modeRelativeHint: (pct: number, home: string) =>
      pct === 0
        ? `You earn about the ${home} average for this job, so we assume the local average abroad.`
        : `You earn ${Math.abs(pct)}% ${pct > 0 ? "above" : "below"} the ${home} average for this job, so we assume the same position abroad.`,
    modeSame: "Same salary (remote job)",
    modeSameHint: "You keep your current salary, converted at our exchange rates.",
    chartTitle: "Savings after 10 years",
    year: "Year",
    colCountry: "Country",
    colGross: "Gross, year 1",
    colNet: "Take-home / month",
    colCost: "Living costs / month",
    colSave: "Saved / month",
    colTotal: "After 10 years",
    deficit: "costs exceed pay",
    copy: "Copy link to these results",
    copied: "Link copied",
    nextTitle: "Next",
    nextTax: "See the full tax breakdown for one salary",
    nextVisa: "Check the work visa salary floors",
    nextOffer: "Compare two job offers",
  },
  ko: {
    home: "지금 일하는 나라",
    job: "직업",
    salary: "내 세전 연봉",
    cost: "월 생활비",
    costHint: "기본값은 실수령액의 절반이에요. 내 생활비로 바꿔 보세요.",
    raise: "연 실질 연봉 인상률",
    ret: "연 실질 투자 수익률",
    mode: "해외 연봉 가정",
    modeRelative: "현지 시장에서 지금 위치 유지",
    modeRelativeHint: (pct: number, home: string) =>
      pct === 0
        ? `지금 ${home} 평균 정도를 받고 있어서, 해외에서도 현지 평균을 받는다고 봐요.`
        : `지금 ${home} 평균보다 ${Math.abs(pct)}% ${pct > 0 ? "더" : "덜"} 받고 있어서, 해외에서도 현지 평균 대비 같은 위치라고 봐요.`,
    modeSame: "같은 연봉 그대로 (원격 근무)",
    modeSameHint: "지금 연봉을 사이트 환율로 바꿔 그대로 받는다고 봐요.",
    chartTitle: "10년 동안 모이는 돈",
    year: "년",
    colCountry: "나라",
    colGross: "첫해 세전",
    colNet: "월 실수령",
    colCost: "월 생활비",
    colSave: "월 저축",
    colTotal: "10년 뒤",
    deficit: "생활비가 더 큼",
    copy: "이 결과 링크 복사",
    copied: "링크를 복사했어요",
    nextTitle: "이어서 보기",
    nextTax: "연봉 하나를 넣고 세금 내역 자세히 보기",
    nextVisa: "나라별 취업비자 최소 연봉 보기",
    nextOffer: "해외 오퍼 두 개 비교하기",
  },
};

const COLORS: Record<TaxCountry, string> = {
  US: "#60a5fa",
  GB: "#f472b6",
  DE: "#facc15",
  JP: "#f87171",
  KR: "#34d399",
  SG: "#a78bfa",
  AU: "#fb923c",
};

function fmtHome(v: number, c: CountryMeta, locale: "en" | "ko"): string {
  const neg = v < 0;
  const a = Math.abs(v);
  let s: string;
  if (c.currency === "KRW") {
    const man = Math.round(a / 10000);
    s =
      man >= 10000
        ? `${Math.floor(man / 10000)}억${man % 10000 ? ` ${(man % 10000).toLocaleString("ko-KR")}만` : ""}\u00a0원`
        : `${man.toLocaleString("ko-KR")}만\u00a0원`;
  } else if (c.currency === "JPY") {
    s = locale === "ko" ? `${Math.round(a / 10000).toLocaleString("ko-KR")}만\u00a0엔` : `¥${Math.round(a).toLocaleString("en-US")}`;
  } else {
    s = `${/^[A-Z]{2,}$/.test(c.symbol) ? c.currency + " " : c.symbol}${Math.round(a).toLocaleString("en-US")}`;
  }
  return neg ? `-${s}` : s;
}

function fmtLocal(v: number, c: CountryMeta): string {
  if (c.currency === "KRW") return `${Math.round(v / 10000).toLocaleString("ko-KR")}만\u00a0원`;
  return `${/^[A-Z]{2,}$/.test(c.symbol) ? c.currency + " " : c.symbol}${Math.round(v).toLocaleString("en-US")}`;
}

const num = (s: string) => Math.max(0, Number(s.replace(/[^0-9.]/g, "")) || 0);

export default function SavingsSimulator({ locale, countries, occupations }: Props) {
  const t = T[locale];
  const byCode = useMemo(() => new Map(countries.map((c) => [c.code, c])), [countries]);
  const [homeCode, setHomeCode] = useState<TaxCountry>(locale === "ko" ? "KR" : "US");
  const [job, setJob] = useState("software-engineer");
  const occ = occupations.find((o) => o.slug === job) ?? occupations[0];
  const home = byCode.get(homeCode)!;
  const [salaryText, setSalaryText] = useState(String(occ.avg[homeCode]));
  const [costText, setCostText] = useState("");
  const [raiseText, setRaiseText] = useState("3");
  const [retText, setRetText] = useState("3");
  const [mode, setMode] = useState<SalaryMode>("relative");
  const [copied, setCopied] = useState(false);

  // 주소의 값으로 미리 채우기 (?home=KR&job=nurse&salary=…&cost=…&raise=3&ret=3&mode=same)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const h = p.get("home")?.toUpperCase() as TaxCountry | undefined;
    if (h && TAX_COUNTRIES.includes(h)) setHomeCode(h);
    const j = p.get("job");
    if (j && occupations.some((o) => o.slug === j)) setJob(j);
    if (num(p.get("salary") ?? "") > 0) setSalaryText(p.get("salary")!);
    if (num(p.get("cost") ?? "") > 0) setCostText(p.get("cost")!);
    if (p.get("raise")) setRaiseText(p.get("raise")!);
    if (p.get("ret")) setRetText(p.get("ret")!);
    if (p.get("mode") === "same") setMode("same");
  }, [occupations]);

  const mySalary = num(salaryText);
  const myNetMonthly = useMemo(() => calcTakeHome(homeCode, mySalary).net / 12, [homeCode, mySalary]);
  const defaultCost = Math.round(myNetMonthly / 2 / (home.currency === "KRW" ? 10000 : 10)) * (home.currency === "KRW" ? 10000 : 10);
  const monthlyCost = costText ? num(costText) : defaultCost;
  const raise = Math.min(num(raiseText), 20) / 100;
  const ret = Math.min(num(retText), 20) / 100;

  const rows = useMemo(
    () =>
      simulate({
        home: { code: home.code, rate: home.rate, bigMacUSD: home.bigMacUSD },
        countries: countries.map((c) => ({ code: c.code, rate: c.rate, bigMacUSD: c.bigMacUSD })),
        mySalary,
        avgSalary: occ.avg,
        monthlyCost,
        raise,
        ret,
        mode,
      }).sort((a, b) => b.assets[10] - a.assets[10]),
    [home, countries, mySalary, occ, monthlyCost, raise, ret, mode]
  );

  const ratioPct = occ.avg[homeCode] > 0 ? Math.round((mySalary / occ.avg[homeCode] - 1) * 100) : 0;

  // 주소에 현재 입력을 남겨 공유할 수 있게 한다
  const shareQuery = useMemo(() => {
    const p = new URLSearchParams({ home: homeCode, job, salary: String(mySalary), raise: raiseText, ret: retText });
    if (costText) p.set("cost", String(monthlyCost));
    if (mode === "same") p.set("mode", "same");
    return p.toString();
  }, [homeCode, job, mySalary, raiseText, retText, costText, monthlyCost, mode]);

  useEffect(() => {
    const id = setTimeout(() => window.history.replaceState(null, "", `${window.location.pathname}?${shareQuery}`), 400);
    return () => clearTimeout(id);
  }, [shareQuery]);

  function changeHome(next: TaxCountry) {
    setHomeCode(next);
    setSalaryText(String(occ.avg[next]));
    setCostText("");
    trackEvent("savings_home", { country: next });
  }
  function changeJob(slug: string) {
    setJob(slug);
    const o = occupations.find((x) => x.slug === slug);
    if (o) setSalaryText(String(o.avg[homeCode]));
    setCostText("");
    trackEvent("savings_job", { occupation: slug });
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${shareQuery}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      trackEvent("savings_share", { occupation: job });
    } catch {
      /* 복사가 막힌 브라우저는 무시 */
    }
  }

  // 차트 (SVG 직접 그림)
  const W = 640;
  const H = 300;
  const pad = { l: 8, r: 92, t: 12, b: 26 };
  const all = rows.flatMap((r) => r.assets);
  const maxV = Math.max(1, ...all);
  const minV = Math.min(0, ...all);
  const x = (i: number) => pad.l + (i / 10) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - minV) / (maxV - minV)) * (H - pad.t - pad.b);
  // 끝점 라벨이 겹치지 않게 아래로 밀어낸다
  const labels = rows
    .map((r) => ({ code: r.code, y: y(r.assets[10]), v: r.assets[10] }))
    .sort((a, b) => a.y - b.y)
    .reduce<{ code: TaxCountry; y: number; v: number }[]>((acc, l) => {
      const prev = acc[acc.length - 1];
      acc.push({ ...l, y: prev && l.y - prev.y < 14 ? prev.y + 14 : l.y });
      return acc;
    }, []);

  const input = "mt-1 w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2.5 text-slate-100";

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs text-slate-400">{t.home}</span>
          <select value={homeCode} onChange={(e) => changeHome(e.target.value as TaxCountry)} className={input}>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs text-slate-400">{t.job}</span>
          <select value={job} onChange={(e) => changeJob(e.target.value)} className={input}>
            {occupations.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs text-slate-400">
            {t.salary} ({home.currency})
          </span>
          <MoneyInput
            value={mySalary}
            onValueChange={(n) => setSalaryText(n ? String(n) : "")}
            className={`${input} tabular-nums`}
          />
        </label>
        <label className="block">
          <span className="text-xs text-slate-400">
            {t.cost} ({home.currency})
          </span>
          <MoneyInput
            value={costText ? monthlyCost : 0}
            placeholder={defaultCost ? `${Math.round(defaultCost).toLocaleString("en-US")}` : undefined}
            onValueChange={(n) => setCostText(n ? String(n) : "")}
            className={`${input} tabular-nums`}
          />
          <span className="text-xs text-slate-500">{t.costHint}</span>
        </label>
        <label className="block">
          <span className="text-xs text-slate-400">{t.raise} (%)</span>
          <input inputMode="decimal" value={raiseText} onChange={(e) => setRaiseText(e.target.value)} className={`${input} tabular-nums`} />
        </label>
        <label className="block">
          <span className="text-xs text-slate-400">{t.ret} (%)</span>
          <input inputMode="decimal" value={retText} onChange={(e) => setRetText(e.target.value)} className={`${input} tabular-nums`} />
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="text-xs text-slate-400 mb-1">{t.mode}</legend>
          <div className="flex flex-col sm:flex-row gap-2">
            {(["relative", "same"] as const).map((m) => (
              <label
                key={m}
                className={`flex-1 cursor-pointer rounded-lg border px-3 py-2 text-sm ${
                  mode === m ? "border-emerald-600 bg-emerald-950/30 text-emerald-200" : "border-slate-700 text-slate-300"
                }`}
              >
                <input type="radio" name="mode" className="sr-only" checked={mode === m} onChange={() => setMode(m)} />
                {m === "relative" ? t.modeRelative : t.modeSame}
              </label>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2">{mode === "relative" ? t.modeRelativeHint(ratioPct, home.name) : t.modeSameHint}</p>
        </fieldset>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:p-5">
        <h2 className="text-lg font-bold text-slate-100 mb-3">{t.chartTitle}</h2>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t.chartTitle}>
          {minV < 0 && <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="#334155" strokeDasharray="4 4" />}
          {[0, 2, 4, 6, 8, 10].map((i) => (
            <text key={i} x={x(i)} y={H - 6} fontSize="11" fill="#64748b" textAnchor="middle">
              {locale === "ko" ? `${i}${t.year}` : i === 0 ? t.year + " 0" : i}
            </text>
          ))}
          {rows.map((r) => (
            <polyline
              key={r.code}
              fill="none"
              stroke={COLORS[r.code]}
              strokeWidth={r.code === homeCode ? 3.5 : 2}
              strokeOpacity={r.code === homeCode ? 1 : 0.85}
              points={r.assets.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
            />
          ))}
          {labels.map((l) => {
            const c = byCode.get(l.code)!;
            return (
              <text key={l.code} x={x(10) + 6} y={l.y + 4} fontSize="11" fill={COLORS[l.code]} fontWeight={l.code === homeCode ? 700 : 500}>
                {c.flag} {fmtHome(l.v, home, locale)}
              </text>
            );
          })}
        </svg>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400">
            <tr>
              <th className="px-3 py-2 text-left">{t.colCountry}</th>
              <th className="px-3 py-2 text-right hidden sm:table-cell">{t.colGross}</th>
              <th className="px-3 py-2 text-right">{t.colNet}</th>
              <th className="px-3 py-2 text-right hidden sm:table-cell">{t.colCost}</th>
              <th className="px-3 py-2 text-right">{t.colSave}</th>
              <th className="px-3 py-2 text-right">{t.colTotal}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const c = byCode.get(r.code)!;
              return (
                <tr key={r.code} className={`border-t border-slate-800 ${r.code === homeCode ? "bg-emerald-950/30" : ""}`}>
                  <td className="px-3 py-2 text-slate-200">
                    <span className="whitespace-nowrap">{c.flag}&nbsp;{c.name}</span>
                  </td>
                  <td className="px-3 py-2 text-right text-slate-400 tabular-nums hidden sm:table-cell">{fmtLocal(r.grossLocal, c)}</td>
                  <td className="px-3 py-2 text-right text-slate-200 tabular-nums">{fmtHome(r.netMonthlyHome, home, locale)}</td>
                  <td className="px-3 py-2 text-right text-slate-400 tabular-nums hidden sm:table-cell">
                    {fmtHome(r.costMonthlyHome, home, locale)}
                  </td>
                  <td className={`px-3 py-2 text-right tabular-nums ${r.saveMonthlyHome < 0 ? "text-rose-400" : "text-slate-200"}`}>
                    {fmtHome(r.saveMonthlyHome, home, locale)}
                    {r.saveMonthlyHome < 0 && <span className="block text-xs">{t.deficit}</span>}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-semibold text-emerald-300">{fmtHome(r.assets[10], home, locale)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={copyLink}
          className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white"
        >
          {copied ? t.copied : t.copy}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
        <h2 className="text-sm font-semibold text-slate-300 mb-3">{t.nextTitle}</h2>
        <ul className="grid gap-2 sm:grid-cols-3 text-sm">
          {(
            [
              [t.nextTax, `${locale === "ko" ? "/ko" : ""}/take-home-pay-calculator?country=${homeCode}&salary=${mySalary}`],
              [t.nextVisa, `${locale === "ko" ? "/ko" : ""}/visa-salary-thresholds`],
              [t.nextOffer, `${locale === "ko" ? "/ko" : ""}/offer-comparison`],
            ] as const
          ).map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="block rounded-lg border border-slate-700 px-3 py-2 text-slate-200 hover:border-emerald-600">
                {label} →
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
