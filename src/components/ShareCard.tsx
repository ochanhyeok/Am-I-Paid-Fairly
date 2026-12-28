"use client";

import { useEffect, useState } from "react";
import type { CountryComparison } from "@/types";
import { countBelow, formatPercentile, formatNumber } from "@/lib/format";
import { trackEvent } from "@/lib/analytics";
import { resultHref } from "@/lib/private-amount";

interface Props {
  percentile: number;
  occupationSlug: string;
  occupationTitle: string;
  miniCountries: CountryComparison[];
  userCountryCode: string;
  bigMacCount: number;
}

export default function ShareCard({
  percentile,
  occupationSlug,
  occupationTitle,
  miniCountries,
  userCountryCode,
  bigMacCount,
}: Props) {
  const [copied, setCopied] = useState(false);
  // 모바일 기본 공유 시트(카카오톡, WhatsApp, 메시지 등) 지원 여부 — 하이드레이션 이후 판단
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  // 공유 링크에는 연봉을 넣지 않고 순위만 넣는다
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${resultHref(occupationSlug, userCountryCode)}&pct=${Math.round(percentile)}`
      : "";

  const shareText = `My ${occupationTitle} salary is above the estimated pay in ${countBelow(percentile)} of 42 countries. Check yours:`;

  async function shareNative() {
    try {
      await navigator.share({ title: "Am I Paid Fairly?", text: shareText, url: shareUrl });
      trackEvent("share", { method: "native", content_type: "result" });
    } catch {
      // 사용자가 공유 시트를 닫은 경우 등은 무시
    }
  }

  function shareTwitter() {
    trackEvent("share", { method: "x", content_type: "result" });
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, "_blank", "noopener,noreferrer,width=550,height=420");
  }

  function shareReddit() {
    trackEvent("share", { method: "reddit", content_type: "result" });
    const url = `https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      trackEvent("share", { method: "copy_link", content_type: "result" });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 API 실패 시 무시
    }
  }

  return (
    <div className="bg-dark-card rounded-2xl p-4 border border-dark-border">
      <h3 className="text-slate-200 font-bold text-sm mb-4">
        Share Your Result
      </h3>

      {/* Preview card */}
      <div className="bg-slate-950 rounded-xl p-5 text-center border border-dark-border">
        <p className="text-slate-600 text-[11px]">amipaidfairly.com</p>
        <p className="text-xl font-extrabold text-slate-50 mt-2">
          Above {countBelow(percentile)} of 42 countries
        </p>
        <p className="text-slate-400 text-xs mt-1">
          {occupationTitle}, by national estimates
        </p>

        {/* Mini country tags */}
        <div className="flex justify-center gap-4 mt-4 text-xs">
          {miniCountries.map((comp) => {
            const text = formatPercentile(comp.percentile);
            const color =
              comp.percentile >= 70
                ? "text-emerald-400"
                : comp.percentile >= 40
                  ? "text-yellow-400"
                  : "text-red-400";
            return (
              <span key={comp.country.code} className={color}>
                {comp.country.flag} {text}
              </span>
            );
          })}
        </div>

        {/* Big Mac */}
        {bigMacCount > 0 && (
          <div className="mt-4 mx-auto max-w-xs bg-dark-card rounded-lg py-2.5 px-4 text-xs text-yellow-400">
            🍔 My salary = {formatNumber(bigMacCount)} Big Macs/year
          </div>
        )}
      </div>

      {/* Share buttons */}
      {canNativeShare && (
        <button
          onClick={shareNative}
          className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white text-sm py-2.5 rounded-lg transition-colors font-semibold"
        >
          Share with friends
        </button>
      )}
      <div className={`flex gap-2 ${canNativeShare ? "mt-2" : "mt-4"}`}>
        <button
          onClick={shareTwitter}
          className="flex-1 bg-dark-border hover:bg-slate-600 active:bg-slate-500 text-slate-300 text-xs sm:text-sm py-2.5 rounded-lg transition-colors font-medium"
        >
          𝕏 Share
        </button>
        <button
          onClick={shareReddit}
          className="flex-1 bg-dark-border hover:bg-slate-600 active:bg-slate-500 text-slate-300 text-xs sm:text-sm py-2.5 rounded-lg transition-colors font-medium"
        >
          Reddit
        </button>
        <button
          onClick={copyLink}
          className="flex-1 bg-dark-border hover:bg-slate-600 active:bg-slate-500 text-slate-300 text-xs sm:text-sm py-2.5 rounded-lg transition-colors font-medium"
        >
          {copied ? "Copied!" : "Copy Link"}
        </button>
      </div>
    </div>
  );
}
