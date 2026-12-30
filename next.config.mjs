/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Oracle VM 배포: GitHub Actions에서 빌드한 standalone 결과물만 서버로 보낸다 (deploy/oracle/)
  output: "standalone",
  // 2026-12-30: 추정이 거친 도시 단위 조합 페이지 약 2만 6천 개를 없앴다(AdSense "가치가 별로 없는 콘텐츠" 거절).
  // 예전 주소는 같은 내용을 볼 수 있는 국가 페이지나 이주 계산기로 보낸다.
  async redirects() {
    const slug = "([a-z0-9-]+)";
    const tool = "/relocate?job=:occupation&from=:from&to=:to";
    return [
      { source: "/salary/:occupation/:country/:city", destination: "/salary/:occupation/:country", permanent: true },
      { source: `/compare-cities/:occupation/:from${slug}-vs-:to${slug}`, destination: tool, permanent: true },
      { source: `/relocate/:occupation/:from${slug}-vs-:to${slug}`, destination: tool, permanent: true },
      { source: `/relocate/:occupation/:from${slug}-to-:to${slug}`, destination: tool, permanent: true },
      { source: "/cities", destination: "/countries", permanent: true },
      { source: "/cities/:city", destination: "/countries", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://adservice.google.com https://*.google.com https://*.gstatic.com https://*.adtrafficquality.google",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: blob: https://www.google-analytics.com https://pagead2.googlesyndication.com https://*.googleapis.com https://*.gstatic.com https://*.doubleclick.net https://*.google.com https://*.adtrafficquality.google",
              "font-src 'self' https://fonts.gstatic.com",
              "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://pagead2.googlesyndication.com https://*.google.com https://*.googleapis.com https://*.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google",
              "frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://*.google.com https://*.googlesyndication.com https://*.adtrafficquality.google",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
