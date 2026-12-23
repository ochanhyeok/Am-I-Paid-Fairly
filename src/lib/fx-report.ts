import { getCountries, getOccupation, getSalaryEntry } from "@/lib/data-loader";
import { TOP_OCCUPATIONS_FOR_SITEMAP } from "@/lib/ssg-config";
import { loadFx, pickMonths, rateIn, type FxData } from "@/lib/fx";
import { koCountry, koOccupation } from "@/i18n/ko";

export interface FxCountryRow {
  code: string;
  name: string;
  flag: string;
  currency: string;
  /** base 통화로 본 현지 통화 1단위 (이번 달 / 지난달 평균) */
  now: number;
  prev: number;
}

export interface FxOccupation {
  slug: string;
  name: string;
  /** 현지 통화 연봉 추정치 (사이트 고정 환율로 만든 값) */
  local: Record<string, number>;
}

export interface FxReport {
  base: "KRW" | "USD";
  fx: Pick<FxData, "asOf" | "live" | "source">;
  nowKey: string;
  prevKey: string;
  nowDays: number;
  rows: FxCountryRow[];
  occupations: FxOccupation[];
}

export async function buildFxReport(locale: "en" | "ko"): Promise<FxReport> {
  const base = locale === "ko" ? "KRW" : "USD";
  const fx = await loadFx();
  const { now, prev } = pickMonths(fx);
  const rows: FxCountryRow[] = [];
  for (const c of getCountries()) {
    const n = rateIn(fx.months[now], c.currency, base);
    const p = rateIn(fx.months[prev], c.currency, base);
    if (n == null || p == null) continue; // ECB에 없는 통화(CLP, COP, CRC)
    rows.push({
      code: c.code,
      name: locale === "ko" ? koCountry(c.code, c.name) : c.name,
      flag: c.flag,
      currency: c.currency,
      now: n,
      prev: p,
    });
  }
  const occupations: FxOccupation[] = [];
  for (const slug of TOP_OCCUPATIONS_FOR_SITEMAP) {
    const o = getOccupation(slug);
    if (!o) continue;
    const local: Record<string, number> = {};
    for (const r of rows) {
      const e = getSalaryEntry(slug, r.code);
      const c = getCountries().find((x) => x.code === r.code)!;
      if (e) local[r.code] = Math.round(e.estimatedSalary * c.exchangeRate);
    }
    occupations.push({ slug, name: locale === "ko" ? koOccupation(slug, o.title) : o.title, local });
  }
  occupations.sort((a, b) => a.name.localeCompare(b.name, locale));
  return {
    base,
    fx: { asOf: fx.asOf, live: fx.live, source: fx.source },
    nowKey: now,
    prevKey: prev,
    nowDays: fx.months[now].days,
    rows,
    occupations,
  };
}

/** 통화별 변화율 (base 기준 현지 통화 가치가 몇 % 올랐나), 같은 통화는 하나만 */
export function currencyMoves(rows: FxCountryRow[], base: string) {
  const seen = new Map<string, { currency: string; change: number; countries: FxCountryRow[] }>();
  for (const r of rows) {
    if (r.currency === base) continue;
    const m = seen.get(r.currency) ?? { currency: r.currency, change: r.now / r.prev - 1, countries: [] };
    m.countries.push(r);
    seen.set(r.currency, m);
  }
  return Array.from(seen.values()).sort((a, b) => b.change - a.change);
}
