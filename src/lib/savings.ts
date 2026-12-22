import { calcTakeHome, type TaxCountry } from "@/lib/tax";

// 10년 자산 시뮬레이터 계산 (브라우저·테스트 공용, 순수 함수)
//
// 모든 금액은 "오늘 돈 가치"(실질) 기준이다. 연봉 인상률과 투자 수익률은 물가 상승분을 뺀 값으로 본다.
// 생활비는 기준 나라의 월 생활비를 달러로 바꾼 뒤 빅맥 가격 비율로 나라별 물가를 반영한다(거친 근사).

export interface SimCountry {
  code: TaxCountry;
  rate: number; // 1 USD = rate 현지 통화
  bigMacUSD: number;
}

export type SalaryMode = "relative" | "same";

export interface SimInput {
  home: SimCountry;
  countries: SimCountry[];
  /** 기준 나라 통화의 내 세전 연봉 */
  mySalary: number;
  /** 직업별 현지 평균 세전 연봉(현지 통화). relative 모드에서 쓴다 */
  avgSalary: Partial<Record<TaxCountry, number>>;
  /** 기준 나라 통화의 월 생활비 */
  monthlyCost: number;
  /** 연 실질 연봉 인상률 (0.03 = 3%) */
  raise: number;
  /** 연 실질 투자 수익률 */
  ret: number;
  mode: SalaryMode;
  years?: number;
}

export interface SimRow {
  code: TaxCountry;
  /** 첫해 세전 연봉(현지 통화) */
  grossLocal: number;
  /** 첫해 월 실수령(기준 통화) */
  netMonthlyHome: number;
  /** 월 생활비(기준 통화 환산) */
  costMonthlyHome: number;
  /** 첫해 월 저축(기준 통화) */
  saveMonthlyHome: number;
  /** 0년~N년 말 자산(기준 통화) */
  assets: number[];
}

export function simulate(input: SimInput): SimRow[] {
  const years = input.years ?? 10;
  const { home } = input;
  const toHome = (local: number, c: SimCountry) => (local / c.rate) * home.rate;
  const homeAvg = input.avgSalary[home.code];
  const ratio = homeAvg && homeAvg > 0 ? input.mySalary / homeAvg : 1;
  const costUSD = input.monthlyCost / home.rate;

  return input.countries.map((c) => {
    let grossLocal: number;
    if (c.code === home.code) grossLocal = input.mySalary;
    else if (input.mode === "same") grossLocal = (input.mySalary / home.rate) * c.rate;
    else grossLocal = (input.avgSalary[c.code] ?? 0) * ratio;

    const costLocalMonthly = costUSD * (c.bigMacUSD / home.bigMacUSD) * c.rate;
    const assets = [0];
    let firstNetMonthly = 0;
    for (let y = 1; y <= years; y++) {
      const gross = grossLocal * Math.pow(1 + input.raise, y - 1);
      const net = calcTakeHome(c.code, gross).net;
      if (y === 1) firstNetMonthly = net / 12;
      const save = net - costLocalMonthly * 12;
      const prev = assets[y - 1];
      assets.push(prev * (1 + input.ret) + toHome(save, c));
    }
    return {
      code: c.code,
      grossLocal,
      netMonthlyHome: toHome(firstNetMonthly, c),
      costMonthlyHome: toHome(costLocalMonthly, c),
      saveMonthlyHome: toHome(firstNetMonthly - costLocalMonthly, c),
      assets,
    };
  });
}
