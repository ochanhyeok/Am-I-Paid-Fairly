import { getCountries, getOccupations, getSalaryEntries } from "@/lib/data-loader";
import { KO_OCCUPATIONS, koCountry } from "@/i18n/ko";
import type { QuizCountry, QuizOccupation } from "@/components/SalaryQuiz";

const QUIZ_OCCUPATIONS = [
  "software-engineer", "data-scientist", "ai-engineer", "web-developer", "nurse", "doctor", "dentist", "pharmacist",
  "teacher", "professor", "accountant", "lawyer", "pilot", "chef", "architect", "civil-engineer", "mechanical-engineer",
  "electrician", "plumber", "police-officer", "firefighter", "graphic-designer", "marketing-manager", "journalist",
  "veterinarian", "psychologist", "barista", "truck-driver", "flight-attendant", "physical-therapist",
];

export function buildQuizData(locale: "en" | "ko"): { countries: QuizCountry[]; occupations: QuizOccupation[] } {
  const countries = getCountries().map((c) => ({ code: c.code, flag: c.flag, name: locale === "ko" ? koCountry(c.code, c.name) : c.name }));
  const titles = new Map(getOccupations().map((o) => [o.slug, o.title]));
  const occupations = QUIZ_OCCUPATIONS.filter((s) => titles.has(s)).map((slug) => ({
    slug,
    name: locale === "ko" ? KO_OCCUPATIONS[slug] : titles.get(slug)!,
    salaries: Object.fromEntries(getSalaryEntries(slug).map((e) => [e.countryCode, Math.round(e.estimatedSalary)])),
  }));
  return { countries, occupations };
}
