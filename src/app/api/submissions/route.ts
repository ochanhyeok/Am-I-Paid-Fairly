import { NextRequest, NextResponse } from "next/server";
import { checkBotId } from "botid/server";
import { callSalaryApi, clientIpFrom, salaryApiConfigured } from "@/lib/salary-api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ALLOWED_FIELDS = [
  "occupationSlug",
  "countryCode",
  "experienceBand",
  "baseSalary",
  "totalComp",
  "companySizeBand",
  "companyType",
  "citySlug",
  "consent",
] as const;

export async function POST(request: NextRequest) {
  if (!salaryApiConfigured()) {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  const verification = await checkBotId();
  if (verification.isBot) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let raw: Record<string, unknown>;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  // 정해진 필드만 그대로 넘긴다
  const body: Record<string, unknown> = {};
  for (const key of ALLOWED_FIELDS) {
    if (raw[key] !== undefined && raw[key] !== "") body[key] = raw[key];
  }

  try {
    const res = await callSalaryApi("/submissions", {
      method: "POST",
      body,
      clientIp: clientIpFrom(request.headers),
    });
    if (res.status === 202 || res.status === 400 || res.status === 409) {
      const data = await res.json().catch(() => ({}));
      return NextResponse.json(data, { status: res.status });
    }
    return NextResponse.json({ error: "upstream_error" }, { status: 502 });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
