"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import MoneyInput from "@/components/MoneyInput";
import { trackEvent } from "@/lib/analytics";

interface CountryOption {
  code: string;
  name: string;
  slug: string;
  flag: string;
  currency: string;
}

interface QuickCompareFormProps {
  occupationSlug: string;
  occupationTitle: string;
  countrySlug?: string;
  countryName?: string;
  countries: CountryOption[];
}

export default function QuickCompareForm({
  occupationSlug,
  occupationTitle,
  countrySlug,
  countryName,
  countries,
}: QuickCompareFormProps) {
  const router = useRouter();
  const [selectedCountry, setSelectedCountry] = useState(countrySlug || "");
  // /result 는 연봉을 고른 나라의 통화로 읽는다. 예전에는 "USD"라고 안내해 한국을 고르고 100,000을 넣으면 10만 원으로 계산됐다
  const [salary, setSalary] = useState(0);
  const currency = countries.find((c) => c.slug === selectedCountry)?.currency;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const country = countries.find((c) => c.slug === selectedCountry);
    if (!country || !salary) return;

    const params = new URLSearchParams();
    params.set("job", occupationSlug);
    params.set("country", country.code);
    params.set("salary", String(salary));

    trackEvent("compare_salary", {
      source: "quick_form",
      occupation: occupationSlug,
      country: country.code,
    });
    router.push(`/result?${params.toString()}`);
  }

  return (
    <div className="bg-dark-card border border-dark-border rounded-xl p-4">
      <p className="text-slate-400 text-xs font-medium mb-3">
        How do you compare as a {occupationTitle}?
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        {/* Country selector */}
        <select
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
          className="flex-1 min-w-0 bg-slate-900/80 border border-dark-border rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-1 focus:ring-accent-blue focus:border-accent-blue appearance-none cursor-pointer"
          required
        >
          <option value="" disabled>
            Select country
          </option>
          {countries.map((c) => (
            <option key={c.code} value={c.slug}>
              {c.flag} {c.name}
            </option>
          ))}
        </select>

        {/* Salary input */}
        <MoneyInput
          value={salary}
          onValueChange={(n) => setSalary(n)}
          placeholder={currency ? `Yearly salary (${currency})` : "Yearly salary"}
          aria-label={currency ? `Yearly gross salary in ${currency}` : "Yearly gross salary"}
          className="flex-1 min-w-0 bg-slate-900/80 border border-dark-border rounded-lg px-3 py-2 text-sm text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-accent-blue focus:border-accent-blue"
          required
        />

        {/* Submit button */}
        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm px-5 py-2 rounded-lg transition-colors shrink-0"
        >
          Compare
        </button>
      </form>
    </div>
  );
}
