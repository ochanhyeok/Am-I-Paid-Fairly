import { ROWS } from "@/data/visa-thresholds";
import { TAX_COUNTRIES, type TaxCountry } from "@/lib/tax";

// 오퍼 비교기용: 세금 계산 지원 국가의 개발자 비자 연봉 기준(현지 통화, 연간)
export function visaThresholdsForTaxCountries(): Partial<Record<TaxCountry, number | null>> {
  const out: Partial<Record<TaxCountry, number | null>> = {};
  for (const row of ROWS) {
    if (TAX_COUNTRIES.includes(row.countryCode as TaxCountry)) out[row.countryCode as TaxCountry] = row.annualThreshold;
  }
  return out;
}
