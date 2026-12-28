// 연봉·생활비처럼 사람이 직접 넣은 금액은 주소에 싣지 않는다.
// 주소에 있으면 서버 접속 기록, 방문 분석, 다른 사이트로 가는 리퍼러에 그대로 남기 때문이다.
// 대신 이 탭의 sessionStorage에만 두고, 금액을 뺀 주소를 열쇠로 쓴다.
// 예전 주소(?salary=…)와 공유 링크(#salary=…)는 layout의 PRIVATE_AMOUNT_SCRIPT가 먼저 걷어 낸다.

export interface PrivateAmounts {
  salary?: string;
  cost?: string;
}

const PREFIX = "aipf_amount:";
// sessionStorage가 막힌 브라우저에서도 화면 이동 중에는 값이 이어지게 한다
const memory = new Map<string, PrivateAmounts>();

function keyOf(href: string): string {
  const u = new URL(href, "https://amipaidfairly.com");
  const q = new URLSearchParams(u.search).toString();
  return PREFIX + u.pathname + (q ? `?${q}` : "");
}

export function stashAmounts(href: string, amounts: PrivateAmounts): void {
  const key = keyOf(href);
  memory.set(key, amounts);
  try {
    sessionStorage.setItem(key, JSON.stringify(amounts));
  } catch {
    // 저장소가 막혀 있으면 메모리 값만 쓴다
  }
}

export function readAmounts(href: string): PrivateAmounts {
  const key = keyOf(href);
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) return JSON.parse(raw) as PrivateAmounts;
  } catch {
    // 아래 메모리 값으로
  }
  return memory.get(key) ?? {};
}

export function currentHref(): string {
  return window.location.pathname + window.location.search;
}

export function resultHref(job: string, country: string): string {
  return `/result?${new URLSearchParams({ job, country }).toString()}`;
}

// 분석·광고 스크립트보다 먼저 실행돼야 하므로 HTML에 그대로 넣는다. 위 keyOf와 같은 규칙으로 열쇠를 만든다.
export const PRIVATE_AMOUNT_SCRIPT = `(function(){try{var l=location,s=new URLSearchParams(l.search),h=new URLSearchParams(l.hash.slice(1)),o={},f=0;["salary","cost"].forEach(function(k){var v=h.get(k)||s.get(k);if(v){o[k]=v;f=1}s.delete(k);h.delete(k)});if(!f)return;var q=s.toString(),c=l.pathname+(q?"?"+q:""),r=h.toString();try{sessionStorage.setItem("${PREFIX}"+c,JSON.stringify(o))}catch(e){}history.replaceState(history.state,"",c+(r?"#"+r:""))}catch(e){}})()`;
