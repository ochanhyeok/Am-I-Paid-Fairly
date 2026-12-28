import { NextRequest, NextResponse } from "next/server";
import { buildResultView } from "@/lib/result-view";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// 연봉은 주소가 아니라 본문으로 받아 계산만 하고 남기지 않는다
export async function POST(request: NextRequest) {
  let raw: { job?: unknown; country?: unknown; salary?: unknown } | null;
  try {
    raw = await request.json();
  } catch {
    raw = null;
  }
  const salary = Math.round(Number(raw?.salary));
  if (typeof raw?.job !== "string" || typeof raw.country !== "string" || !Number.isSafeInteger(salary) || salary <= 0) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const view = buildResultView(raw.job, raw.country, salary);
  if (!view) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json(view, { headers: { "Cache-Control": "no-store" } });
}
