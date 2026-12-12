import type { Metadata } from "next";
import Link from "next/link";
import OfferComparator from "@/components/OfferComparator";
import { buildTaxCountryMeta } from "@/lib/tax/meta";
import { visaThresholdsForTaxCountries } from "@/lib/tax/visa";

const URL = "https://amipaidfairly.com/offer-comparison";
const title = "Job Offer Comparison: International Offers After Tax (2026)";
const description =
  "Compare two or three job offers in different countries: take-home pay after tax, purchasing power and whether the salary clears the work visa line.";

export const metadata: Metadata = {
  title: `${title} | AIPF`,
  description,
  alternates: { canonical: URL, languages: { en: URL, ko: "https://amipaidfairly.com/ko/offer-comparison", "x-default": URL } },
  openGraph: { title, description, url: URL, siteName: "Am I Paid Fairly?", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function OfferComparisonPage() {
  const { countries, usBigMac } = buildTaxCountryMeta("en");
  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/" className="hover:text-slate-300">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">Offer comparison</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 mb-3">Compare International Job Offers</h1>
      <p className="text-slate-400 leading-relaxed mb-8">
        A bigger number abroad is not always a better offer. Enter up to three offers to compare what you would keep after tax, what it buys
        locally, and whether the base salary clears the software engineer visa line.
      </p>
      <OfferComparator
        locale="en"
        countries={countries}
        usBigMac={usBigMac}
        visaThresholds={visaThresholdsForTaxCountries()}
        visaHref="/visa-salary-thresholds"
      />
      <section className="mt-12 text-sm text-slate-400 leading-relaxed space-y-3">
        <h2 className="text-lg font-bold text-slate-100">How it works</h2>
        <p>
          Take-home pay uses the same 2026 tax engine as our{" "}
          <Link href="/take-home-pay-calculator" className="text-emerald-400 hover:text-emerald-300">take-home pay calculator</Link> (single
          person, no children; US without state income tax; Singapore as a foreign employee). The visa check compares the base salary with the
          threshold for an experienced software engineer from our{" "}
          <Link href="/visa-salary-thresholds" className="text-emerald-400 hover:text-emerald-300">visa salary thresholds</Link> table (Singapore:
          youngest age band, so mid-career applicants need more). Japan and the US have no fixed figure.
        </p>
      </section>
    </main>
  );
}
