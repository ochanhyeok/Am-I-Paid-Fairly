// 방문 분석(GA4)과 광고(AdSense) 스크립트를 불러와도 되는지 정한다.
// 유럽(EEA·영국·스위스) 시간대에서는 동의를 누르기 전까지 아무것도 불러오지 않는다.
// 그 밖의 지역은 불러오되, 푸터의 "쿠키 설정"에서 언제든 끌 수 있다.

export type ConsentChoice = "granted" | "denied";

const KEY = "aipf_consent";
export const CONSENT_OPEN_EVENT = "aipf:consent-open";

// Europe/* 말고도 EEA에 속하는 시간대
const EXTRA_ZONES = [
  "Atlantic/Canary",
  "Atlantic/Madeira",
  "Atlantic/Azores",
  "Atlantic/Reykjavik",
  "Atlantic/Faroe",
  "Atlantic/Faeroe",
  "Africa/Ceuta",
  "Arctic/Longyearbyen",
  "Asia/Nicosia",
  "Asia/Famagusta",
  "Iceland",
  "GB",
  "GB-Eire",
  "Eire",
  "Portugal",
  "Poland",
  "CET",
  "MET",
  "EET",
  "WET",
];

// 시간대는 유럽이 아닌데 IP가 유럽인 방문자는 구글 태그가 이 목록으로 한 번 더 막는다
export const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
  "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

export function needsConsent(): boolean {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    // 시간대를 모르면 묻는 쪽으로
    if (!zone) return true;
    return zone.startsWith("Europe/") || EXTRA_ZONES.includes(zone);
  } catch {
    return true;
  }
}

export function readChoice(): ConsentChoice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function saveChoice(choice: ConsentChoice): void {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // 저장이 막혀 있으면 이번 방문에만 적용된다
  }
}

/** 브라우저의 추적 거부 신호(Global Privacy Control) */
export function optOutSignal(): boolean {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

/** 거부하면 이미 만들어진 분석·광고 쿠키를 지운다 */
export function clearTrackingCookies(): void {
  const host = window.location.hostname;
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0].trim();
    if (!/^(_ga|_gid|_gat|_gcl|__gads|__gpi|__eoi)/.test(name)) continue;
    for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}
