import HtmlLang from "@/components/ko/HtmlLang";

// 한국어는 기본 줄바꿈이 글자 단위라 "어 / 느 정도일까"처럼 단어 중간에서 끊긴다.
// keep-all로 어절 단위로 끊고, 긴 URL·숫자는 overflow-wrap으로 넘치지 않게 한다.
export default function KoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="ko" className="break-keep [overflow-wrap:anywhere]">
      <HtmlLang />
      {children}
    </div>
  );
}
