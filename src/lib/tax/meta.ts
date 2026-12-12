import { getCountry, getBigMacEntry, getSalaryEntry } from "@/lib/data-loader";
import { TAX_COUNTRIES } from "@/lib/tax";
import type { CountryMeta } from "@/components/TakeHomeCalculator";
import { koCountry } from "@/i18n/ko";

// 계산기 클라이언트에 넘길 국가 메타데이터(서버에서 생성)
export function buildTaxCountryMeta(locale: "en" | "ko"): { countries: CountryMeta[]; usBigMac: number } {
  const countries = TAX_COUNTRIES.map((code) => {
    const c = getCountry(code)!;
    const swe = getSalaryEntry("software-engineer", code)!;
    const step = c.exchangeRate > 50 ? 1000000 : 1000;
    return {
      code,
      name: locale === "ko" ? koCountry(code, c.name) : c.name,
      flag: c.flag,
      currency: c.currency,
      symbol: c.currencySymbol,
      rate: c.exchangeRate,
      bigMacUSD: getBigMacEntry(code)!.dollarPrice,
      defaultSalary: Math.round((swe.estimatedSalary * c.exchangeRate) / step) * step,
    };
  });
  return { countries, usBigMac: getBigMacEntry("US")!.dollarPrice };
}
