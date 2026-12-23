import { getOccupations, getCountries } from "@/lib/data-loader";
import { koOccupation, koCountry, koCategory } from "@/i18n/ko";

export interface ReportOccupation {
  slug: string;
  label: string;
  group: string;
}
export interface ReportCountry {
  code: string;
  label: string;
  flag: string;
  currency: string;
  currencySymbol: string;
}

// 제보 페이지용 직업·국가 목록 (현지 언어 이름, 분야별 묶음)
export function buildReportMeta(locale: "en" | "ko") {
  const occupations: ReportOccupation[] = getOccupations()
    .map((o) => ({
      slug: o.slug,
      label: locale === "ko" ? koOccupation(o.slug, o.title) : o.title,
      group: locale === "ko" ? koCategory(o.category) : o.category,
    }))
    .sort((a, b) => (a.group === b.group ? a.label.localeCompare(b.label, locale) : a.group.localeCompare(b.group, locale)));
  const countries: ReportCountry[] = getCountries()
    .map((c) => ({
      code: c.code,
      label: locale === "ko" ? koCountry(c.code, c.name) : c.name,
      flag: c.flag,
      currency: c.currency,
      currencySymbol: c.currencySymbol,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));
  return { occupations, countries };
}
