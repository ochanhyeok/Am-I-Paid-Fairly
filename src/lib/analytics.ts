// GA4 이벤트 전송 헬퍼
// GA 스크립트가 없거나(로컬/ID 미설정) 차단된 경우 조용히 무시한다.
// GA4 관리 > 이벤트에서 아래 이벤트를 "주요 이벤트"로 표시하면 실사용자 지표로 쓸 수 있다.
//   - compare_salary      : 메인/퀵 폼에서 연봉 비교 실행
//   - relocation_calculate: 이직 계산기 실행
//   - share               : 결과/블로그 공유 (method 파라미터로 채널 구분)

type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (command: "event" | "consent", eventName: string, params?: GtagParams) => void;
  }
}

export function trackEvent(eventName: string, params?: GtagParams): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  try {
    window.gtag("event", eventName, params);
  } catch {
    // 분석 실패가 사용자 흐름을 막지 않도록 무시
  }
}
