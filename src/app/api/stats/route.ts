import { NextRequest, NextResponse } from "next/server";
import { callSalaryApi, salaryApiConfigured } from "@/lib/salary-api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SLUG = /^[a-z0-9-]{1,100}$/;
const COUNTRY = /^[A-Z]{2}$/;
const BANDS = new Set(["Y0_1", "Y2_4", "Y5_9", "Y10_PLUS"]);
const COMPANY_TYPES = new Set([
  "LARGE_IT_SERVICES",
  "SMALL_IT_SERVICES",
  "BIG_TECH",
  "FINANCE",
  "STARTUP",
  "GLOBAL_COMPANY",
  "OTHER_IN_HOUSE",
]);

export async function GET(request: NextRequest) {
  if (!salaryApiConfigured()) {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
  const q = request.nextUrl.searchParams;
  const occupation = q.get("occupation") ?? "";
  const country = q.get("country") ?? "";
  const experience = q.get("experience");
  const companyType = q.get("companyType");
  if (
    !SLUG.test(occupation) ||
    !COUNTRY.test(country) ||
    (experience && !BANDS.has(experience)) ||
    (companyType && !COMPANY_TYPES.has(companyType))
  ) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const params = new URLSearchParams({ occupation, country });
  if (experience) params.set("experience", experience);
  if (companyType) params.set("companyType", companyType);

  try {
    const res = await callSalaryApi(`/stats?${params.toString()}`, { method: "GET" });
    if (!res.ok) {
      return NextResponse.json({ error: "upstream_error" }, { status: res.status === 400 ? 400 : 502 });
    }
    const data = await res.json();
    return NextResponse.json(data, {
      // 집계는 1시간 CDN 캐시 (개별 제보가 실시간으로 드러나지 않게)
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600" },
    });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
