// 서버 전용: Oracle VM의 Spring 제보 API(salary-api)를 호출한다.
// 브라우저는 이 API 주소와 토큰을 모른다. Next.js 라우트(서버)에서만 import 한다.

const TIMEOUT_MS = 5000;

export function salaryApiConfigured(): boolean {
  return Boolean(process.env.SALARY_API_URL && process.env.SALARY_API_TOKEN);
}

export async function callSalaryApi(
  path: string,
  init: { method: "GET" | "POST"; body?: unknown; clientIp?: string }
): Promise<Response> {
  const base = process.env.SALARY_API_URL!.replace(/\/$/, "");
  const headers: Record<string, string> = {
    "X-Internal-Token": process.env.SALARY_API_TOKEN!,
    Accept: "application/json",
  };
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  if (init.clientIp) headers["X-Client-IP"] = init.clientIp;

  return fetch(`${base}${path}`, {
    method: init.method,
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

/** Caddy가 넣어 주는 X-Forwarded-For에서 방문자 IP를 꺼낸다. 중복 방지 해시와 제출 횟수 제한에만 쓰이고 저장되지 않는다. */
export function clientIpFrom(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}
