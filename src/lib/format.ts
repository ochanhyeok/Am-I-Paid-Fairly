// 통화 포맷: "$140,000" 또는 "₩55,000,000"
export function formatCurrency(
  amount: number,
  currencySymbol: string = "$"
): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toLocaleString("en-US");
  return `${currencySymbol}${formatted}`;
}

// "Above 32 of 42": 나라별(도시별) 추정치 가운데 몇 곳보다 높은지. 전 세계 개인의 순위가 아니므로 "Top N%"라고 쓰지 않는다
export function countBelow(percent: number, total = 42): number {
  return Math.round((percent * total) / 100);
}
export function formatPercentile(percent: number, total = 42): string {
  return `Above ${countBelow(percent, total)} of ${total}`;
}

// 숫자 포맷: "8,181"
export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

// 연간 → 월간 변환
export function toMonthly(annual: number): number {
  return Math.round(annual / 12);
}

// 연간 → 시급 변환 (40시간/주 × 52주 = 2,080시간)
export function toHourly(annual: number): number {
  return Math.round((annual / 2080) * 100) / 100;
}

// 시급 포맷: "$52.88"
export function formatHourly(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

// USD 포맷 (축약): "$42.3K" 또는 "$1.2M"
export function formatUSDShort(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(1)}K`;
  }
  return `$${Math.round(amount)}`;
}
