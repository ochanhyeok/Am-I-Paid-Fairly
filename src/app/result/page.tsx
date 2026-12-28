import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getOccupation, getCountry } from "@/lib/data-loader";
import ResultLoader from "./ResultLoader";

// 연봉은 주소에 싣지 않는다 (src/lib/private-amount.ts). 공유 링크에는 백분위(pct)만 들어간다.
interface Props {
  searchParams: Promise<{ job?: string; country?: string; pct?: string }>;
}

function parsePct(pct?: string): number | undefined {
  return typeof pct === "string" && /^\d{1,3}$/.test(pct) && Number(pct) <= 100 ? Number(pct) : undefined;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { job, country, pct } = await searchParams;
  const occ = job ? getOccupation(job) : undefined;
  const cty = country ? getCountry(country) : undefined;
  const percentile = parsePct(pct);

  const title = occ && cty
    ? `${occ.title} Salary in ${cty.name} | Am I Paid Fairly?`
    : "Salary Comparison Result | Am I Paid Fairly?";
  const description = occ && cty && percentile !== undefined
    ? `As a ${occ.title} in ${cty.name}, I earn more than the estimated pay in ${Math.round((percentile * 42) / 100)} of 42 countries. See how your salary compares.`
    : "Compare your salary with the same job in 42 countries.";

  const ogParams = new URLSearchParams();
  if (occ) ogParams.set("occupation", occ.title);
  if (cty) ogParams.set("country", cty.name);
  if (percentile !== undefined) ogParams.set("percentile", String(percentile));
  const images = [`/api/og?${ogParams.toString()}`];

  return {
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ResultPage({ searchParams }: Props) {
  const { job, country } = await searchParams;
  const occ = job ? getOccupation(job) : undefined;
  const cty = country ? getCountry(country) : undefined;
  if (!occ || !cty) redirect("/");

  return (
    <ResultLoader
      key={`${occ.slug}-${cty.code}`}
      job={occ.slug}
      jobTitle={occ.title}
      country={cty.code}
      countryName={cty.name}
      currency={cty.currency}
      currencySymbol={cty.currencySymbol}
    />
  );
}
