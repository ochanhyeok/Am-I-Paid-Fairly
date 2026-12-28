/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Oracle VM 배포: GitHub Actions에서 빌드한 standalone 결과물만 서버로 보낸다 (deploy/oracle/)
  output: "standalone",
  // 예전 비교 페이지 버튼이 /relocate/직업/A-to-B 로 잘못 연결돼 있었다(페이지는 A-vs-B만 받는다).
  // 이미 퍼진 주소로 들어온 사람과 검색엔진을 맞는 주소로 보낸다.
  async redirects() {
    return [
      {
        source: "/relocate/:occupation/:from([a-z0-9-]+)-to-:to([a-z0-9-]+)",
        destination: "/relocate/:occupation/:from-vs-:to",
        permanent: true,
      },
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
