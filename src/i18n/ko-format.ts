// 한국어 화면용 금액 포맷

// 원화: 1억 이상은 "1억 234만 원", 그 미만은 "5,520만 원"
export function formatKRW(amount: number): string {
  const man = Math.round(amount / 10_000);
  if (man >= 10_000) {
    const eok = Math.floor(man / 10_000);
    const rest = man % 10_000;
    // 줄바꿈 때 "만 / 원"처럼 단위가 떨어지지 않도록 줄바꿈 없는 공백(\u00a0)을 쓴다
    return rest > 0 ? `${eok}억\u00a0${rest.toLocaleString("ko-KR")}만\u00a0원` : `${eok}억\u00a0원`;
  }
  return `${man.toLocaleString("ko-KR")}만\u00a0원`;
}

// 달러: "$140,000"
export function formatUSD(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

// 현지 통화: "€80,543", "CHF 95,410"
export function formatLocal(amount: number, symbol: string): string {
  const n = Math.round(amount).toLocaleString("en-US");
  return /^[A-Z]{2,}$/.test(symbol) ? `${symbol} ${n}` : `${symbol}${n}`;
}

// 받침 유무에 따라 조사를 고른다. 괄호 안 설명은 무시한다. 예: josa("미국", "은", "는") → "미국은"
export function josa(word: string, withBatchim: string, withoutBatchim: string): string {
  const base = word.replace(/\([^)]*\)\s*$/, "").trim();
  const last = base.charCodeAt(base.length - 1);
  let batchim = false;
  if (last >= 0xac00 && last <= 0xd7a3) {
    const jong = (last - 0xac00) % 28;
    // '으로/로'는 ㄹ 받침 뒤에서 '로'를 쓴다.
    batchim = withBatchim === "으로" ? jong !== 0 && jong !== 8 : jong !== 0;
  } else if (/[a-zA-Z]$/.test(base)) {
    batchim = /[lmnr]$/i.test(base) && withBatchim !== "으로";
  } else if (/[0-9]$/.test(base)) {
    batchim = /[013678]$/.test(base);
  }
  return word + (batchim ? withBatchim : withoutBatchim);
}
