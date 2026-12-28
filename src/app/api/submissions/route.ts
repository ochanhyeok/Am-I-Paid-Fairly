import { NextRequest, NextResponse } from "next/server";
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

// 봇 방지 (Vercel BotID는 Vercel 밖에서 동작하지 않아 2026-12 Oracle 이전 때 뺐다)
// 1) 숨김 필드(website)를 채운 요청은 저장하지 않고 성공처럼 응답한다
// 2) IP당 1시간에 5건까지만 받는다 (서버 프로세스 메모리, 재시작하면 초기화)
// 3) API 쪽에서도 당일 중복 해시와 초기 전량 수동 검수(MANUAL_REVIEW_ALL)가 걸려 있다
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function rateLimited(ip: string, now: number): boolean {
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    recent.set(ip, hits);
    return true;
  }
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) {
    // 오래된 항목 정리
    for (const [k, v] of Array.from(recent.entries())) if (v.every((t) => now - t >= WINDOW_MS)) recent.delete(k);
  }
  return false;
}

export async function POST(request: NextRequest) {
  // 화면에서 제보를 닫았으면 주소로 직접 보낸 제보도 받지 않는다
  if (process.env.NEXT_PUBLIC_SALARY_SUBMISSIONS !== "on" || !salaryApiConfigured()) {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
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
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return NextResponse.json({ status: "PENDING" }, { status: 202 });
  }
  const ip = clientIpFrom(request.headers);
  if (rateLimited(ip, Date.now())) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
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
      clientIp: ip,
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
