"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { koPathFor, enPathFor } from "@/i18n/ko";

// 언어 전환 링크. 대응하는 번역 페이지가 있으면 그곳으로, 없으면 해당 언어의 홈으로 보낸다.
export default function LangToggle() {
  const pathname = usePathname() ?? "/";
  const isKo = pathname === "/ko" || pathname.startsWith("/ko/");
  const href = isKo ? enPathFor(pathname) : koPathFor(pathname) ?? "/ko";
  return (
    <Link
      href={href}
      hrefLang={isKo ? "en" : "ko"}
      className="ml-1 px-2 py-1 text-xs font-semibold text-slate-300 border border-slate-700 hover:border-slate-500 hover:text-white rounded-md transition-colors"
      aria-label={isKo ? "View in English" : "한국어로 보기"}
    >
      {isKo ? "EN" : "한국어"}
    </Link>
  );
}
