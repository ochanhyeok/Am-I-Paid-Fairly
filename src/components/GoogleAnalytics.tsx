"use client";

import Script from "next/script";
import { CONSENT_REGIONS } from "@/lib/consent";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const GA_ID_PATTERN = /^G-[A-Z0-9]{6,12}$/;

export default function GoogleAnalytics({ consented }: { consented: boolean }) {
  if (!GA_ID || !GA_ID_PATTERN.test(GA_ID)) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: ${JSON.stringify(CONSENT_REGIONS)} });
          ${consented ? "gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });" : ""}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  );
}
