import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChromeSwitch from "@/components/ChromeSwitch";
import KoHeader from "@/components/ko/KoHeader";
import KoFooter from "@/components/ko/KoFooter";
import ConsentGate from "@/components/ConsentGate";
import { PRIVATE_AMOUNT_SCRIPT } from "@/lib/private-amount";

const dmSans = localFont({
  // 구글에서 받지 않고 저장소에 둔다. 빌드 중 다운로드가 자주 실패해 CI와 배포가 멈췄다
  src: "./fonts/dm-sans-latin-wght-normal.woff2",
  variable: "--font-dm-sans",
  weight: "100 1000",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

export const metadata: Metadata = {
  // Vercel 밖에서는 VERCEL_URL이 없어 상대 경로 OG 이미지가 localhost:3000으로 풀린다. 정규 주소로 고정.
  metadataBase: new URL("https://amipaidfairly.com"),
  title: "Am I Paid Fairly? — Global Salary Comparison",
  description:
    "Compare your salary with the same job in 42 countries. See how many countries you out-earn, a world salary map, and Big Mac purchasing power. Free, no login required.",
  keywords: [
    "salary comparison",
    "global salary",
    "am i paid fairly",
    "salary percentile",
    "international salary",
  ],
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  verification: {
    google: [
      "MrECvrjpt3wmdi56cllNejohfsaWjgcWO-xS15ZWp00",
      "KOmBTqyLAC9drkNnmkacfOREc89-kvZ-cY2HWFAdRpM",
    ],
  },
  openGraph: {
    title: "Am I Paid Fairly? — Global Salary Comparison",
    description:
      "Compare your salary with the same job in 42 countries. See how many countries you out-earn, a world salary map, and Big Mac purchasing power.",
    url: "https://amipaidfairly.com",
    siteName: "Am I Paid Fairly?",
    type: "website",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "Am I Paid Fairly? — Global Salary Comparison",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Am I Paid Fairly? — Global Salary Comparison",
    description:
      "Compare your salary with the same job in 42 countries. Free, no login required.",
    images: ["/api/og"],
  },
  alternates: {
    canonical: "https://amipaidfairly.com",
  },
  other: {
    "google-adsense-account": "ca-pub-2403565022366483",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html data-scroll-behavior="smooth" lang="en" className="dark" suppressHydrationWarning>
      <body className={`${dmSans.variable} font-sans min-h-screen flex flex-col`}>
        <script dangerouslySetInnerHTML={{ __html: PRIVATE_AMOUNT_SCRIPT }} />
        <ConsentGate />
        <ChromeSwitch en={<Header />} ko={<KoHeader />} />
        <div className="flex-1">{children}</div>
        <ChromeSwitch en={<Footer />} ko={<KoFooter />} />
      </body>
    </html>
  );
}
