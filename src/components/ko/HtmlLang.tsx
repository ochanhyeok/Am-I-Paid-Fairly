"use client";

import { useEffect } from "react";

// 루트 레이아웃은 lang="en"으로 고정되어 있으므로 한국어 구간에서는 lang 속성을 바꿔 준다.
export default function HtmlLang() {
  useEffect(() => {
    const el = document.documentElement;
    el.lang = "ko";
    return () => {
      el.lang = "en";
    };
  }, []);
  return null;
}
