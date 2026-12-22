import { getOccupations, getSalaryEntry } from "@/lib/data-loader";
import { TAX_COUNTRIES, type TaxCountry } from "@/lib/tax";
import { buildTaxCountryMeta } from "@/lib/tax/meta";
import type { CountryMeta } from "@/components/TakeHomeCalculator";
import { koOccupation } from "@/i18n/ko";

export interface SimOccupation {
  slug: string;
  name: string;
  /** 현지 통화 기준 평균 세전 연봉 추정치 */
  avg: Record<TaxCountry, number>;
}

// 시뮬레이터 클라이언트에 넘길 데이터(서버에서 생성). 7개국 모두 추정치가 있는 직업만 넣는다.
export function buildSavingsMeta(locale: "en" | "ko"): {
  countries: CountryMeta[];
  occupations: SimOccupation[];
} {
  const { countries } = buildTaxCountryMeta(locale);
  const rate = new Map(countries.map((c) => [c.code, c.rate]));
  const occupations: SimOccupation[] = [];
  for (const o of getOccupations()) {
    const avg = {} as Record<TaxCountry, number>;
    let ok = true;
    for (const code of TAX_COUNTRIES) {
      const e = getSalaryEntry(o.slug, code);
      if (!e) {
        ok = false;
        break;
      }
      avg[code] = Math.round(e.estimatedSalary * rate.get(code)!);
    }
    if (ok) occupations.push({ slug: o.slug, name: locale === "ko" ? koOccupation(o.slug, o.title) : o.title, avg });
  }
  occupations.sort((a, b) => a.name.localeCompare(b.name, locale));
  return { countries, occupations };
}
