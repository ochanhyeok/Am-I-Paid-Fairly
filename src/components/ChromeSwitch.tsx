"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// 경로가 /ko로 시작하면 한국어 헤더·푸터를, 아니면 영어판을 보여준다.
export default function ChromeSwitch({ en, ko }: { en: ReactNode; ko: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const isKo = pathname === "/ko" || pathname.startsWith("/ko/");
  return <>{isKo ? ko : en}</>;
}
