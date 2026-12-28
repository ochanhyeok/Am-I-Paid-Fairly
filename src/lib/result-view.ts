import type { CountryComparison, SalaryResult } from "@/types";
import { calculateSalaryResult, pickRepresentativeCountries } from "@/lib/salary-calculator";
import { formatCurrency } from "@/lib/format";
import { getCity, getCitySalaryEntry, getCountry } from "@/lib/data-loader";

export interface CitySuggestion {
  cityName: string;
  citySlug: string;
  countryName: string;
  countrySlug: string;
  countryFlag: string;
  estimatedSalary: number;
  colAdjusted: number;
}

export interface ResultView {
  result: SalaryResult;
  miniCountries: CountryComparison[];
  userSalaryFormatted: string;
  userSalaryUSDFormatted: string;
  citySuggestions: CitySuggestion[];
}

const SUGGESTED_CITIES = ["new-york", "london", "tokyo", "singapore", "sydney", "berlin", "seoul", "toronto"];

export function buildResultView(job: string, country: string, salary: number): ResultView | null {
  const result = calculateSalaryResult(job, country, salary);
  if (!result) return null;

  // "What if you moved?" 영역: 사는 나라를 뺀 도시 4곳
  const citySuggestions = SUGGESTED_CITIES.map((slug) => {
    const city = getCity(slug);
    if (!city || city.countryCode === country) return null;
    const entry = getCitySalaryEntry(job, slug);
    const cityCountry = getCountry(city.countryCode);
    if (!entry || !cityCountry) return null;
    return {
      cityName: city.name,
      citySlug: city.slug,
      countryName: cityCountry.name,
      countrySlug: cityCountry.slug,
      countryFlag: cityCountry.flag,
      estimatedSalary: entry.estimatedSalary,
      colAdjusted: entry.colAdjusted,
    };
  })
    .filter((s): s is CitySuggestion => s !== null)
    .slice(0, 4);

  return {
    result,
    miniCountries: pickRepresentativeCountries(result.countryComparisons, country),
    userSalaryFormatted: formatCurrency(result.userSalaryLocal, result.userCountry.currencySymbol),
    userSalaryUSDFormatted: formatCurrency(result.userSalaryUSD),
    citySuggestions,
  };
}
