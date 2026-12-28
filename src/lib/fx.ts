import snapshot from "@/data/fx-snapshot.json";

// 월간 환율 리포트용 환율 (ECB 유로 기준환율, 하루 한 번 서버에서 받아 옴)
//
// 사이트의 연봉 추정치는 countries.json의 고정 환율(2026년 10~12월 평균)을 쓴다. 바꾸려면 data-sources/prices.json을
// 고치고 연봉을 다시 생성해야 한다. 이 모듈은 현지 통화 연봉을 "이번 달 시세"로 다시 환산할 때만 쓴다.

export const ECB_URL = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml";
export const ECB_PAGE =
  "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html";

export interface FxMonth {
  days: number;
  /** 1 EUR = rates[통화] (EUR 자체는 1) */
  rates: Record<string, number>;
}

export interface FxData {
  source: string;
  asOf: string; // 마지막 기준일 YYYY-MM-DD
  months: Record<string, FxMonth>; // "YYYY-MM" → 월평균
  live: boolean; // ECB에서 방금 받아 온 값이면 true, 저장된 스냅샷이면 false
}

/** ECB 90일 XML → 월평균 */
export function parseEcbXml(xml: string): Omit<FxData, "live"> | null {
  const sums = new Map<string, { days: number; sum: Record<string, number> }>();
  let asOf = "";
  const dayRe = /<Cube time="(\d{4}-\d{2}-\d{2})">([\s\S]*?)<\/Cube>/g;
  let m: RegExpExecArray | null;
  while ((m = dayRe.exec(xml))) {
    const day = m[1];
    if (day > asOf) asOf = day;
    const key = day.slice(0, 7);
    const acc = sums.get(key) ?? { days: 0, sum: {} };
    acc.days++;
    const rateRe = /currency="([A-Z]{3})" rate="([\d.]+)"/g;
    let r: RegExpExecArray | null;
    while ((r = rateRe.exec(m[2]))) {
      acc.sum[r[1]] = (acc.sum[r[1]] ?? 0) + Number(r[2]);
    }
    sums.set(key, acc);
  }
  if (!asOf) return null;
  const months: Record<string, FxMonth> = {};
  for (const k of Array.from(sums.keys()).sort()) {
    const v = sums.get(k)!;
    const rates: Record<string, number> = {};
    for (const c of Object.keys(v.sum)) rates[c] = Number((v.sum[c] / v.days).toPrecision(6));
    months[k] = { days: v.days, rates };
  }
  return { source: "ECB euro foreign exchange reference rates (eurofxref-hist-90d.xml), monthly averages", asOf, months };
}

export async function loadFx(): Promise<FxData> {
  try {
    const res = await fetch(ECB_URL, { next: { revalidate: 86400 } });
    if (res.ok) {
      const parsed = parseEcbXml(await res.text());
      if (parsed && Object.keys(parsed.months).length >= 2) return { ...parsed, live: true };
    }
  } catch {
    /* 네트워크 실패 시 스냅샷 사용 */
  }
  return { ...(snapshot as Omit<FxData, "live">), live: false };
}

/** 비교할 두 달: 마지막 달(진행 중일 수 있음)과 그 전달. 마지막 달이 5영업일 미만이면 한 달씩 당긴다. */
export function pickMonths(fx: FxData): { now: string; prev: string } {
  const keys = Object.keys(fx.months).sort();
  let i = keys.length - 1;
  if (fx.months[keys[i]].days < 5 && i >= 2) i--;
  return { now: keys[i], prev: keys[i - 1] };
}

/** base 통화로 본 1 cur의 값 (예: base=KRW, cur=JPY → 1엔 = ?원). 없는 통화면 null */
export function rateIn(month: FxMonth, cur: string, base: string): number | null {
  const r = (c: string) => (c === "EUR" ? 1 : month.rates[c]);
  const a = r(cur);
  const b = r(base);
  return a && b ? b / a : null;
}
