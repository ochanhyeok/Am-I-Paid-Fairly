"use client";

import { keepNumbers } from "@/lib/keep-numbers";
import { useMemo, useState } from "react";
import { formatKRW } from "@/i18n/ko-format";
import MoneyInput from "@/components/MoneyInput";
import { calcTakeHome, type TaxCountry } from "@/lib/tax";
import type { CountryMeta } from "@/components/TakeHomeCalculator";
import { trackEvent } from "@/lib/analytics";

interface Props {
  locale: "en" | "ko";
  countries: CountryMeta[];
  usBigMac: number;
  /** 소프트웨어 엔지니어 비자 연봉 기준(현지 통화, 연간). 없으면 고정 기준 없음 */
  visaThresholds: Partial<Record<TaxCountry, number | null>>;
  visaHref: string;
}

interface Offer {
  code: TaxCountry;
  base: string;
  bonus: string;
  equity: string;
}

const T = {
  en: {
    offer: "Offer",
    add: "+ Add an offer",
    remove: "Remove",
    country: "Country",
    base: "Base salary (yearly)",
    bonus: "Bonus (yearly)",
    equity: "Stock / equity (yearly value)",
    result: "Side by side",
    gross: "Total gross",
    net: "Take-home",
    netMonth: "per month",
    usd: "Take-home in USD",
    ppp: "Purchasing power",
    visa: "Visa salary line (software engineer)",
    pass: (p: number) => `Clears it (+${p}%)`,
    fail: (p: number) => `Short by ${p}%`,
    noLine: "No fixed figure",
    home: "Home country",
    best: "Most purchasing power",
    note:
      "Bonus and stock are taxed as ordinary salary in this estimate. Purchasing power uses Big Mac price ratios; housing, schooling and stock price risk are not included.",
  },
  ko: {
    offer: "오퍼",
    add: "+ 오퍼 추가",
    remove: "삭제",
    country: "국가",
    base: "기본 연봉",
    bonus: "보너스(연간)",
    equity: "주식·스톡옵션(연간 가치)",
    result: "한눈에 비교",
    gross: "세전 총보상",
    net: "실수령",
    netMonth: "월",
    usd: "실수령(달러)",
    ppp: "구매력 환산",
    visa: "비자 연봉 기준(개발자)",
    pass: (p: number) => `통과 (+${p}%)`,
    fail: (p: number) => `${p}% 부족`,
    noLine: "고정 기준 없음",
    home: "본국",
    best: "구매력 1위",
    note:
      "보너스와 주식은 일반 급여와 같이 과세된다고 가정했습니다. 구매력은 빅맥 가격 비율로 계산하며, 주거비·교육비·주가 변동 위험은 반영하지 않습니다.",
  },
};

const num = (s: string) => Math.max(0, Number(s.replace(/[^0-9]/g, "")) || 0);
const usd = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
function money(v: number, c: CountryMeta, locale: "en" | "ko") {
  if (locale === "ko" && c.currency === "KRW") {
    return formatKRW(v);
  }
  const n = Math.round(v).toLocaleString("en-US");
  return /^[A-Z]{2,}$/.test(c.symbol) || c.symbol === "kr" ? `${c.currency} ${n}` : `${c.symbol}${n}`;
}

export default function OfferComparator({ locale, countries, usBigMac, visaThresholds, visaHref }: Props) {
  const t = T[locale];
  const byCode = useMemo(() => new Map(countries.map((c) => [c.code, c])), [countries]);
  const homeCode: TaxCountry = locale === "ko" ? "KR" : "US";
  const initial = (code: TaxCountry): Offer => ({ code, base: String(byCode.get(code)!.defaultSalary), bonus: "", equity: "" });
  const [offers, setOffers] = useState<Offer[]>(
    locale === "ko" ? [initial("KR"), initial("DE")] : [initial("US"), initial("GB")]
  );

  const rows = offers.map((o) => {
    const c = byCode.get(o.code)!;
    const gross = num(o.base) + num(o.bonus) + num(o.equity);
    const r = calcTakeHome(o.code, gross);
    const netUSD = r.net / c.rate;
    const ppp = netUSD * (usBigMac / c.bigMacUSD);
    const line = visaThresholds[o.code];
    const visa =
      o.code === homeCode
        ? { kind: "home" as const }
        : line === undefined || line === null
          ? { kind: "none" as const }
          : { kind: num(o.base) >= line ? ("pass" as const) : ("fail" as const), pct: num(o.base) >= line
                ? Math.floor(((num(o.base) - line) / line) * 100)
                : Math.max(1, Math.round(((line - num(o.base)) / line) * 100)) };
    return { o, c, gross, r, netUSD, ppp, visa };
  });
  const top = rows.reduce((a, b) => (b.ppp > a.ppp ? b : a), rows[0]);
  const best = top.ppp > 0 ? top : null; // 연봉을 다 지웠을 때 1위 표시가 뜨지 않게

  function update(i: number, patch: Partial<Offer>) {
    setOffers((prev) => prev.map((o, j) => (j === i ? { ...o, ...patch } : o)));
  }
  function changeCountry(i: number, code: TaxCountry) {
    const c = byCode.get(code)!;
    update(i, { code, base: String(c.defaultSalary), bonus: "", equity: "" });
    trackEvent("offer_country", { country: code });
  }

  const input = "mt-1 w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-slate-100 tabular-nums";

  return keepNumbers(
    <div className="space-y-8">
      <div className={`grid gap-4 ${offers.length === 3 ? "lg:grid-cols-3" : "sm:grid-cols-2"}`}>
        {offers.map((o, i) => {
          const c = byCode.get(o.code)!;
          return (
            <div key={i} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <p className="font-semibold text-slate-100">
                  {t.offer} {String.fromCharCode(65 + i)}
                </p>
                {offers.length > 2 && (
                  <button type="button" onClick={() => setOffers(offers.filter((_, j) => j !== i))} className="text-xs text-slate-500 hover:text-rose-400">
                    {t.remove}
                  </button>
                )}
              </div>
              <label className="block">
                <span className="text-xs text-slate-400">{t.country}</span>
                <select value={o.code} onChange={(e) => changeCountry(i, e.target.value as TaxCountry)} className={input}>
                  {countries.map((x) => (
                    <option key={x.code} value={x.code}>
                      {x.flag} {x.name}
                    </option>
                  ))}
                </select>
              </label>
              {(["base", "bonus", "equity"] as const).map((k) => (
                <label key={k} className="block">
                  <span className="text-xs text-slate-400">
                    {t[k]} ({c.currency})
                  </span>
                  <MoneyInput
                    value={num(o[k])}
                    onValueChange={(n) => update(i, { [k]: n ? String(n) : "" })}
                    className={input}
                  />
                </label>
              ))}
            </div>
          );
        })}
      </div>
      {offers.length < 3 && (
        <button
          type="button"
          onClick={() => setOffers([...offers, initial(countries.find((c) => !offers.some((o) => o.code === c.code))!.code)])}
          className="text-sm text-emerald-400 hover:text-emerald-300"
        >
          {t.add}
        </button>
      )}

      <div>
        <h2 className="text-xl font-bold text-slate-100 mb-3">{t.result}</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 text-slate-400">
              <tr>
                <th className="px-3 py-2 text-left"></th>
                {rows.map((r, i) => (
                  <th key={i} className="px-3 py-2 text-right">
                    {t.offer} {String.fromCharCode(65 + i)}
                    <span className="block text-slate-300 font-normal">
                      {r.c.flag}&nbsp;{r.c.name}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              <tr className="border-t border-slate-800">
                <td className="px-3 py-2 text-slate-400">{t.gross}</td>
                {rows.map((r, i) => (
                  <td key={i} className="px-3 py-2 text-right text-slate-300">{money(r.gross, r.c, locale)}</td>
                ))}
              </tr>
              <tr className="border-t border-slate-800">
                <td className="px-3 py-2 text-slate-400">{t.net}</td>
                {rows.map((r, i) => (
                  <td key={i} className="px-3 py-2 text-right text-slate-100">
                    {money(r.r.net, r.c, locale)}
                    <span className="block text-xs text-slate-500">
                      {t.netMonth} {money(r.r.net / 12, r.c, locale)} · {(r.r.effectiveRate * 100).toFixed(0)}%
                    </span>
                  </td>
                ))}
              </tr>
              <tr className="border-t border-slate-800">
                <td className="px-3 py-2 text-slate-400">{t.usd}</td>
                {rows.map((r, i) => (
                  <td key={i} className="px-3 py-2 text-right text-slate-100">{usd(r.netUSD)}</td>
                ))}
              </tr>
              <tr className="border-t border-slate-800">
                <td className="px-3 py-2 text-slate-400">{t.ppp}</td>
                {rows.map((r, i) => (
                  <td key={i} className={`px-3 py-2 text-right font-semibold ${r === best ? "text-emerald-300" : "text-emerald-500/80"}`}>
                    {usd(r.ppp)}
                    {r === best && <span className="block text-xs font-normal text-emerald-400">{t.best}</span>}
                  </td>
                ))}
              </tr>
              <tr className="border-t border-slate-800">
                <td className="px-3 py-2 text-slate-400">
                  <a href={visaHref} className="underline hover:text-slate-200">{t.visa}</a>
                </td>
                {rows.map((r, i) => (
                  <td key={i} className="px-3 py-2 text-right">
                    {r.visa.kind === "home" && <span className="text-slate-500">{t.home}</span>}
                    {r.visa.kind === "none" && <span className="text-slate-500">{t.noLine}</span>}
                    {r.visa.kind === "pass" && <span className="text-emerald-400">{t.pass(r.visa.pct)}</span>}
                    {r.visa.kind === "fail" && <span className="text-rose-400">{t.fail(r.visa.pct)}</span>}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 mt-3">{t.note}</p>
      </div>
    </div>
  );
}
