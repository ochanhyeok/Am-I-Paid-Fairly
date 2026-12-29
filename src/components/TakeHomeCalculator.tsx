"use client";

import { keepNumbers } from "@/lib/keep-numbers";
import { useEffect, useMemo, useState } from "react";
import { formatKRW } from "@/i18n/ko-format";
import MoneyInput from "@/components/MoneyInput";
import { calcTakeHome, TAX_COUNTRIES, type TaxCountry, type UsState } from "@/lib/tax";
import { trackEvent } from "@/lib/analytics";
import { currentHref, readAmounts } from "@/lib/private-amount";

export interface CountryMeta {
  code: TaxCountry;
  name: string;
  flag: string;
  currency: string;
  symbol: string;
  rate: number; // 1 USD = rate 현지통화
  bigMacUSD: number; // 현지 빅맥의 달러 가격
  defaultSalary: number; // 현지 통화 기준 기본값(소프트웨어 엔지니어 추정치)
}

interface Props {
  locale: "en" | "ko";
  countries: CountryMeta[];
  usBigMac: number;
  initialCountry?: TaxCountry;
}

const T = {
  en: {
    country: "Country",
    salary: "Gross annual salary",
    state: "US state",
    stateNone: "No state income tax (TX, FL, WA…)",
    stateCA: "California",
    stateNYC: "New York City",
    sgResident: "Singapore citizen or PR (pays CPF)",
    net: "Take-home pay",
    perYear: "per year",
    perMonth: "per month",
    effective: "Effective deduction rate",
    deductions: "Deductions",
    gross: "Gross salary",
    total: "Total deductions",
    compareTitle: "The same salary in 7 countries",
    compareNote: (usd: string) =>
      `Your gross salary converted to ${usd} and applied in each country (other countries assume no US state tax and a foreign employee in Singapore). Purchasing power uses Big Mac price ratios.`,
    colCountry: "Country",
    colGross: "Gross",
    colNet: "Take-home",
    colRate: "Deducted",
    colPpp: "Purchasing power",
    pick: "Use this country",
  },
  ko: {
    country: "국가",
    salary: "세전 연봉",
    state: "미국 주(州)",
    stateNone: "주 소득세 없음 (텍사스·플로리다·워싱턴 등)",
    stateCA: "캘리포니아",
    stateNYC: "뉴욕시",
    sgResident: "싱가포르 시민·영주권자 (CPF 납부)",
    net: "실수령액",
    perYear: "연간",
    perMonth: "월",
    effective: "실효 공제율",
    deductions: "공제 내역",
    gross: "세전 연봉",
    total: "공제 합계",
    compareTitle: "같은 연봉이라면 7개국에서 얼마 남을까?",
    compareNote: (usd: string) =>
      `입력한 연봉을 ${usd}로 환산해 나라별로 적용했습니다(위에서 따로 고르지 않으면 미국은 주세 없음, 싱가포르는 외국인 근로자 기준). 구매력은 빅맥 가격 비율로 계산합니다.`,
    colCountry: "국가",
    colGross: "세전",
    colNet: "실수령",
    colRate: "공제율",
    colPpp: "구매력 환산",
    pick: "이 나라로 계산",
  },
};

function fmt(amount: number, symbol: string, currency: string, locale: "en" | "ko"): string {
  if (locale === "ko" && currency === "KRW") {
    return formatKRW(amount);
  }
  const n = Math.round(amount).toLocaleString("en-US");
  return /^[A-Z]{2,}$/.test(symbol) || symbol === "kr" ? `${currency} ${n}` : `${symbol}${n}`;
}

const usd = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;

export default function TakeHomeCalculator({ locale, countries, usBigMac, initialCountry }: Props) {
  const t = T[locale];
  const byCode = useMemo(() => new Map(countries.map((c) => [c.code, c])), [countries]);
  const [code, setCode] = useState<TaxCountry>(initialCountry ?? (locale === "ko" ? "KR" : "US"));
  const meta = byCode.get(code)!;
  const [salaryText, setSalaryText] = useState(String(meta.defaultSalary));
  // 나라를 바꿀 때 쓰는 정확한 달러 값. 반올림한 금액을 다시 환산하면 한국→미국→한국에서 55,000,000이 55,000,440이 된다
  const [exactUSD, setExactUSD] = useState<number | null>(null);
  const [usState, setUsState] = useState<UsState>("none");
  const [sgResident, setSgResident] = useState(false);

  // 주소의 나라(?country=KR)와 이 탭에 남긴 연봉으로 미리 채우기
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const qc = p.get("country")?.toUpperCase() as TaxCountry | undefined;
    // 사이트 안에서 넘어올 때는 # 뒤의 금액이 그대로 남아 있다(서버로는 전송되지 않는다)
    const fromHash = new URLSearchParams(window.location.hash.slice(1)).get("salary");
    const qs = Number((fromHash ?? p.get("salary") ?? readAmounts(currentHref()).salary ?? "").replace(/[,\s]/g, ""));
    if (qc && TAX_COUNTRIES.includes(qc)) {
      setCode(qc);
      // 나라만 있으면 그 나라 기본 연봉으로 (원화 금액이 달러로 읽히지 않게)
      setSalaryText(String(byCode.get(qc)!.defaultSalary));
    }
    if (qs > 0) setSalaryText(String(Math.round(qs)));
  }, [byCode]);

  const gross = Math.max(0, Number(salaryText.replace(/[^0-9]/g, "")) || 0);
  const result = useMemo(() => calcTakeHome(code, gross, { usState, sgResident }), [code, gross, usState, sgResident]);

  const grossUSD = exactUSD ?? gross / meta.rate;
  const compare = useMemo(
    () =>
      countries
        .map((c) => {
          const local = grossUSD * c.rate;
          // 고른 나라는 위에서 정한 조건(주세·CPF)을 그대로 써야 위아래 숫자가 같다
          const r = calcTakeHome(c.code, c.code === code ? gross : local, c.code === code ? { usState, sgResident } : undefined);
          const netUSD = r.net / c.rate;
          return { c, local, r, netUSD, ppp: netUSD * (usBigMac / c.bigMacUSD) };
        })
        .sort((a, b) => b.netUSD - a.netUSD),
    [countries, grossUSD, usBigMac, code, gross, usState, sgResident]
  );

  function changeCountry(next: TaxCountry) {
    const n = byCode.get(next)!;
    // 연봉 수준을 유지하도록 환율로 환산해 옮긴다
    setExactUSD(grossUSD);
    setSalaryText(String(Math.round(grossUSD * n.rate)));
    setCode(next);
    trackEvent("take_home_country", { country: next });
  }

  const maxLine = Math.max(1, ...result.lines.map((l) => l.amount));

  return keepNumbers(
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs text-slate-400">{t.country}</span>
          <select
            value={code}
            onChange={(e) => changeCountry(e.target.value as TaxCountry)}
            className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2.5 text-slate-100"
          >
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs text-slate-400">
            {t.salary} ({meta.currency})
          </span>
          <MoneyInput
            value={gross}
            onValueChange={(n) => {
              setExactUSD(null);
              setSalaryText(n ? String(n) : "");
            }}
            className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2.5 text-slate-100 tabular-nums"
          />
        </label>
        {code === "US" && (
          <label className="block sm:col-span-2">
            <span className="text-xs text-slate-400">{t.state}</span>
            <select
              value={usState}
              onChange={(e) => setUsState(e.target.value as UsState)}
              className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2.5 text-slate-100"
            >
              <option value="none">{t.stateNone}</option>
              <option value="CA">{t.stateCA}</option>
              <option value="NYC">{t.stateNYC}</option>
            </select>
          </label>
        )}
        {code === "SG" && (
          <label className="flex items-center gap-2 sm:col-span-2 text-sm text-slate-300">
            <input type="checkbox" checked={sgResident} onChange={(e) => setSgResident(e.target.checked)} />
            {t.sgResident}
          </label>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/20 p-4 sm:col-span-1">
          <p className="text-xs text-slate-400">
            {t.net} · {t.perMonth}
          </p>
          <p className="text-2xl font-extrabold text-emerald-300 tabular-nums">
            {fmt(result.net / 12, meta.symbol, meta.currency, locale)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs text-slate-400">
            {t.net} · {t.perYear}
          </p>
          <p className="text-2xl font-bold text-white tabular-nums">{fmt(result.net, meta.symbol, meta.currency, locale)}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs text-slate-400">{t.effective}</p>
          <p className="text-2xl font-bold text-white tabular-nums">{(result.effectiveRate * 100).toFixed(1)}%</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">{t.deductions}</h3>
        <ul className="space-y-2.5">
          {result.lines.map((l) => (
            <li key={l.key}>
              <div className="flex justify-between text-sm">
                <span className="text-slate-300">{locale === "ko" ? l.ko : l.en}</span>
                <span className="text-slate-200 tabular-nums">{fmt(l.amount, meta.symbol, meta.currency, locale)}</span>
              </div>
              <div className="h-1.5 rounded bg-slate-800 mt-1">
                <div className="h-1.5 rounded bg-rose-500/70" style={{ width: `${(l.amount / maxLine) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <div className="flex justify-between text-sm mt-4 pt-3 border-t border-slate-800">
          <span className="text-slate-400">{t.total}</span>
          <span className="text-slate-100 font-semibold tabular-nums">
            {fmt(result.totalDeductions, meta.symbol, meta.currency, locale)}
          </span>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-slate-100 mb-2">{t.compareTitle}</h2>
        <p className="text-sm text-slate-400 mb-4">{t.compareNote(usd(grossUSD))}</p>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 text-slate-400">
              <tr>
                <th className="px-3 py-2 text-left">{t.colCountry}</th>
                <th className="px-3 py-2 text-right hidden sm:table-cell">{t.colGross}</th>
                <th className="px-3 py-2 text-right">{t.colNet}</th>
                <th className="px-3 py-2 text-right">{t.colRate}</th>
                <th className="px-3 py-2 text-right">{t.colPpp}</th>
              </tr>
            </thead>
            <tbody>
              {compare.map(({ c, local, r, netUSD, ppp }) => (
                <tr key={c.code} className={`border-t border-slate-800 ${c.code === code ? "bg-blue-950/40" : ""}`}>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => changeCountry(c.code)}
                      className="text-slate-200 hover:text-white text-left"
                      title={t.pick}
                    >
                      <span className="whitespace-nowrap">{c.flag}&nbsp;{c.name}</span>
                    </button>
                  </td>
                  <td className="px-3 py-2 text-right text-slate-400 tabular-nums hidden sm:table-cell">
                    {fmt(local, c.symbol, c.currency, locale)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-slate-100">
                    {usd(netUSD)}
                    <span className="block text-xs text-slate-500">{fmt(r.net, c.symbol, c.currency, locale)}</span>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-slate-300">{(r.effectiveRate * 100).toFixed(0)}%</td>
                  <td className="px-3 py-2 text-right tabular-nums text-emerald-400">{usd(ppp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
