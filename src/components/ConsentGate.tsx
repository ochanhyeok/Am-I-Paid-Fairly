"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import AdSenseScript from "@/components/AdSense";
import {
  CONSENT_OPEN_EVENT,
  clearTrackingCookies,
  needsConsent,
  optOutSignal,
  readChoice,
  saveChoice,
  type ConsentChoice,
} from "@/lib/consent";

const T = {
  en: {
    label: "Cookie choices",
    body: "We'd like to use Google Analytics to see which pages get used, and Google AdSense to show ads. Both set cookies. The site works the same if you say no.",
    policy: "Privacy policy",
    policyHref: "/privacy",
    no: "Decline",
    yes: "Accept",
  },
  ko: {
    label: "쿠키 설정",
    body: "어떤 페이지가 쓰이는지 보려고 구글 애널리틱스를, 광고를 보여 주려고 구글 애드센스를 써요. 둘 다 쿠키를 만들어요. 거부해도 사이트는 똑같이 쓸 수 있어요.",
    policy: "개인정보처리방침",
    policyHref: "/ko/privacy",
    no: "거부",
    yes: "동의",
  },
};

export default function ConsentGate() {
  const pathname = usePathname() ?? "/";
  const t = pathname === "/ko" || pathname.startsWith("/ko/") ? T.ko : T.en;
  const [allowed, setAllowed] = useState(false);
  const [explicit, setExplicit] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const choice = readChoice();
    if (choice) {
      setAllowed(choice === "granted");
      setExplicit(choice === "granted");
    } else if (optOutSignal()) {
      // 브라우저가 추적 거부를 알려 왔으면 묻지 않고 거부로 둔다
      setAllowed(false);
    } else if (needsConsent()) {
      setOpen(true);
    } else {
      setAllowed(true);
    }
    const show = () => setOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, show);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, show);
  }, []);

  function choose(choice: ConsentChoice) {
    saveChoice(choice);
    setOpen(false);
    if (choice === "granted") {
      setExplicit(true);
      setAllowed(true);
      window.gtag?.("consent", "update", {
        ad_storage: "granted",
        ad_user_data: "granted",
        ad_personalization: "granted",
        analytics_storage: "granted",
      });
      return;
    }
    clearTrackingCookies();
    // 이미 실행된 스크립트는 되돌릴 수 없어 새로 연다
    if (allowed) window.location.reload();
  }

  return (
    <>
      {allowed && (
        <>
          <GoogleAnalytics consented={explicit} />
          <AdSenseScript />
        </>
      )}
      {open && (
        <div role="region" aria-label={t.label} className="fixed inset-x-0 bottom-0 z-[90] p-3 sm:p-4">
          <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-2xl break-keep sm:flex-row sm:items-center">
            <p className="flex-1 text-sm leading-relaxed text-slate-300">
              {t.body}{" "}
              <Link href={t.policyHref} className="underline hover:text-slate-100">
                {t.policy}
              </Link>
            </p>
            <div className="flex shrink-0 gap-2">
              {(["denied", "granted"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => choose(c)}
                  className="flex-1 rounded-lg border border-slate-600 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-700"
                >
                  {c === "denied" ? t.no : t.yes}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
