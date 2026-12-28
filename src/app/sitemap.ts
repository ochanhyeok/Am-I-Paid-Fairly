import { MetadataRoute } from "next";
import { getOccupations, getCountries, getCities } from "@/lib/data-loader";
import { blogPosts } from "@/data/blog-posts";
import { TOP_OCCUPATIONS_FOR_SITEMAP, isIndexableOccupation } from "@/lib/ssg-config";
import { KO_OCCUPATIONS } from "@/i18n/ko";
import { koBlogPosts, KO_POST_SLUGS } from "@/data/blog-posts-ko";
import { KO_TRANSLATED_SLUGS } from "@/data/ko-translated-slugs";

const BASE_URL = "https://amipaidfairly.com";

// 빌드 시각이 아니라 실제 데이터/콘텐츠 갱신일을 lastmod로 쓴다.
// 데이터 보정이나 페이지 구조 변경 시 이 날짜를 갱신할 것.
const DATA_UPDATED = new Date("2026-12-28");
const LEGAL_UPDATED = new Date("2026-03-01");

export default function sitemap(): MetadataRoute.Sitemap {
  if (
    KO_TRANSLATED_SLUGS.length !== KO_POST_SLUGS.size ||
    KO_TRANSLATED_SLUGS.some((s) => !KO_POST_SLUGS.has(s))
  ) {
    throw new Error("ko-translated-slugs.ts is out of sync with blog-posts-ko.ts");
  }
  const occupations = getOccupations();
  const countries = getCountries();

  // ISR Write 절감: ISR 라우트는 TOP 30 직업만 사이트맵에 포함
  // 나머지 145개 직업은 /browse, /salary/[occ] 내부 링크로 자연 발견
  const sitemapOccupations = occupations.filter((occ) =>
    TOP_OCCUPATIONS_FOR_SITEMAP.includes(occ.slug)
  );

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly",
      priority: 1.0,
    },
  ];

  // /salary/[occupation] 페이지 (30개)
  const occupationPages: MetadataRoute.Sitemap = occupations.filter((occ) => isIndexableOccupation(occ.slug)).map((occ) => ({
    url: `${BASE_URL}/salary/${occ.slug}`,
    lastModified: DATA_UPDATED,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  // /salary/[occupation]/[country] 페이지 (TOP 30 × 42 = 1,260개)
  const occupationCountryPages: MetadataRoute.Sitemap = sitemapOccupations.flatMap(
    (occ) =>
      countries.map((country) => ({
        url: `${BASE_URL}/salary/${occ.slug}/${country.slug}`,
        lastModified: DATA_UPDATED,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      }))
  );

  // /rankings/[occupation] 페이지 (30개)
  const rankingPages: MetadataRoute.Sitemap = occupations.filter((occ) => isIndexableOccupation(occ.slug)).map((occ) => ({
    url: `${BASE_URL}/rankings/${occ.slug}`,
    lastModified: DATA_UPDATED,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // /compare/[occupation]/[pair] 페이지
  const usVsCountries = [
    "south-korea", "japan", "germany", "united-kingdom", "france",
    "switzerland", "australia", "canada", "india", "china",
    "singapore", "brazil", "netherlands",
    "mexico", "poland", "israel", "ireland", "italy",
  ];
  const nonUsPairs = [
    ["south-korea", "japan"], ["united-kingdom", "germany"],
    ["australia", "canada"], ["india", "china"],
    ["france", "germany"], ["japan", "germany"],
    ["south-korea", "india"], ["united-kingdom", "france"],
    ["australia", "united-kingdom"], ["canada", "united-kingdom"],
    ["switzerland", "germany"], ["japan", "australia"],
    ["germany", "netherlands"], ["india", "singapore"],
    ["poland", "germany"], ["turkey", "germany"],
    ["australia", "new-zealand"], ["spain", "italy"],
    ["united-kingdom", "ireland"], ["china", "japan"],
    ["brazil", "mexico"], ["india", "united-kingdom"],
  ];
  const comparePages: MetadataRoute.Sitemap = sitemapOccupations.flatMap((occ) => [
    ...usVsCountries.map((countrySlug) => ({
      url: `${BASE_URL}/compare/${occ.slug}/united-states-vs-${countrySlug}`,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...nonUsPairs.map(([a, b]) => ({
      url: `${BASE_URL}/compare/${occ.slug}/${a}-vs-${b}`,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ]);

  // 정적 페이지 (browse, about, privacy)
  const infoPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/browse`,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/top-paying-jobs`,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/visa-salary-thresholds`,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/countries`,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: { languages: { en: `${BASE_URL}/countries`, ko: `${BASE_URL}/ko/countries` } },
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: DATA_UPDATED,
      changeFrequency: "yearly" as const,
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: LEGAL_UPDATED,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: DATA_UPDATED,
      changeFrequency: "yearly" as const,
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: LEGAL_UPDATED,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    },
  ];

  // /blog 페이지
  const blogListPage: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/blog`,
      lastModified: new Date(Math.max(...blogPosts.map((p) => new Date(p.date).getTime()))),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
  ];

  const blogCategoryPages: MetadataRoute.Sitemap = [
    "rankings",
    "guides",
    "analysis",
    "career-finance",
  ].map((cat) => ({
    url: `${BASE_URL}/blog/category/${cat}`,
    lastModified: DATA_UPDATED,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const blogPostPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // --- 도시 관련 페이지 ---
  const cities = getCities();

  // /cities 브라우즈 페이지
  const citiesBrowsePage: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/cities`,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
  ];

  // /cities/[city] 개별 도시 페이지 (86개)
  const cityPages: MetadataRoute.Sitemap = cities.map((city) => ({
    url: `${BASE_URL}/cities/${city.slug}`,
    lastModified: DATA_UPDATED,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // /salary/[occupation]/[country]/[city] 도시 상세 페이지 (TOP 30만)
  const cityDetailPages: MetadataRoute.Sitemap = sitemapOccupations.flatMap((occ) =>
    cities.map((city) => {
      const country = countries.find((c) => c.code === city.countryCode);
      if (!country) return null;
      return {
        url: `${BASE_URL}/salary/${occ.slug}/${country.slug}/${city.slug}`,
        lastModified: DATA_UPDATED,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      };
    }).filter(Boolean)
  ) as MetadataRoute.Sitemap;

  // /compare-cities/[occupation]/[pair] 도시 비교 페이지
  const cityPairs: [string, string][] = [
    ["new-york", "london"], ["new-york", "san-francisco"],
    ["san-francisco", "seattle"], ["new-york", "tokyo"],
    ["london", "berlin"], ["london", "paris"],
    ["seoul", "tokyo"], ["singapore", "tokyo"],
    ["sydney", "melbourne"], ["toronto", "vancouver"],
    ["bangalore", "singapore"], ["mumbai", "delhi"],
    ["san-francisco", "london"], ["zurich", "new-york"],
    ["berlin", "amsterdam"],
    ["new-york", "toronto"], ["london", "sydney"],
    ["san-francisco", "bangalore"], ["tokyo", "shanghai"],
    ["paris", "berlin"], ["seoul", "singapore"],
    ["munich", "berlin"], ["boston", "new-york"],
    ["toronto", "london"], ["shanghai", "singapore"],
  ];
  const compareCityPages: MetadataRoute.Sitemap = sitemapOccupations.flatMap((occ) =>
    cityPairs.map(([a, b]) => ({
      url: `${BASE_URL}/compare-cities/${occ.slug}/${a}-vs-${b}`,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );

  // --- Relocation Calculator 페이지 ---
  const relocatePage: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/relocate`,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    },
  ];

  const relocatePages: MetadataRoute.Sitemap = sitemapOccupations.flatMap((occ) =>
    cityPairs.map(([a, b]) => ({
      url: `${BASE_URL}/relocate/${occ.slug}/${a}-vs-${b}`,
      lastModified: DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );

  // 조합형 페이지(/salary/[occ]/[country](/[city]), /compare, /compare-cities, /relocate/[occ]/[pair])는
  // noindex 처리했으므로 사이트맵에서 제외한다. 위 배열 정의는 재포함 시를 위해 남겨둠.
  // 2026-12: 도시별 페이지(/cities/[city])도 noindex. 직업 허브·순위·한국어 직업은 상위 30개만 포함.
  void [occupationCountryPages, comparePages, cityDetailPages, compareCityPages, relocatePages, cityPages];

  // 한국어판 페이지와 hreflang 대응 (en ↔ ko)
  const pair = (en: string, ko: string) => ({
    languages: { en: `${BASE_URL}${en}`, ko: `${BASE_URL}${ko}` },
  });
  const koPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/ko`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.9, alternates: pair("", "/ko") },
    { url: `${BASE_URL}/ko/visa-salary-thresholds`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.8, alternates: pair("/visa-salary-thresholds", "/ko/visa-salary-thresholds") },
    { url: `${BASE_URL}/ko/take-home-pay-calculator`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.9, alternates: pair("/take-home-pay-calculator", "/ko/take-home-pay-calculator") },
    { url: `${BASE_URL}/take-home-pay-calculator`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.9, alternates: pair("/take-home-pay-calculator", "/ko/take-home-pay-calculator") },
    { url: `${BASE_URL}/ko/offer-comparison`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.8, alternates: pair("/offer-comparison", "/ko/offer-comparison") },
    { url: `${BASE_URL}/offer-comparison`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.8, alternates: pair("/offer-comparison", "/ko/offer-comparison") },
    { url: `${BASE_URL}/ko/savings-simulator`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.8, alternates: pair("/savings-simulator", "/ko/savings-simulator") },
    { url: `${BASE_URL}/savings-simulator`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.8, alternates: pair("/savings-simulator", "/ko/savings-simulator") },
    { url: `${BASE_URL}/ko/report-salary`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.7, alternates: pair("/report-salary", "/ko/report-salary") },
    { url: `${BASE_URL}/report-salary`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.7, alternates: pair("/report-salary", "/ko/report-salary") },
    { url: `${BASE_URL}/ko/fx-salary-report`, lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.8, alternates: pair("/fx-salary-report", "/ko/fx-salary-report") },
    { url: `${BASE_URL}/fx-salary-report`, lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.8, alternates: pair("/fx-salary-report", "/ko/fx-salary-report") },
    { url: `${BASE_URL}/ko/salary-quiz`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.7, alternates: pair("/salary-quiz", "/ko/salary-quiz") },
    { url: `${BASE_URL}/salary-quiz`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.7, alternates: pair("/salary-quiz", "/ko/salary-quiz") },
    { url: `${BASE_URL}/ko/about`, lastModified: DATA_UPDATED, changeFrequency: "yearly" as const, priority: 0.4, alternates: pair("/about", "/ko/about") },
    { url: `${BASE_URL}/ko/privacy`, lastModified: new Date("2026-12-28"), changeFrequency: "yearly" as const, priority: 0.3, alternates: pair("/privacy", "/ko/privacy") },
    { url: `${BASE_URL}/ko/blog`, lastModified: DATA_UPDATED, changeFrequency: "weekly" as const, priority: 0.6, alternates: pair("/blog", "/ko/blog") },
    ...koBlogPosts.map((p) => ({
      url: `${BASE_URL}/ko/blog/${p.slug}`,
      lastModified: new Date(blogPosts.find((b) => b.slug === p.slug)?.date ?? DATA_UPDATED),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      alternates: pair(`/blog/${p.slug}`, `/ko/blog/${p.slug}`),
    })),
    { url: `${BASE_URL}/ko/countries`, lastModified: DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.6, alternates: pair("/countries", "/ko/countries") },
    ...occupations
      .filter((occ) => KO_OCCUPATIONS[occ.slug] && isIndexableOccupation(occ.slug))
      .map((occ) => ({
        url: `${BASE_URL}/ko/salary/${occ.slug}`,
        lastModified: DATA_UPDATED,
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: pair(`/salary/${occ.slug}`, `/ko/salary/${occ.slug}`),
      })),
  ];
  staticPages[0].alternates = pair("", "/ko");
  for (const p of occupationPages) {
    const slug = p.url.split("/salary/")[1];
    if (KO_OCCUPATIONS[slug]) p.alternates = pair(`/salary/${slug}`, `/ko/salary/${slug}`);
  }

  for (const p of infoPages) {
    const path = p.url.replace(BASE_URL, "");
    if (path === "/visa-salary-thresholds" || path === "/about" || path === "/privacy") p.alternates = pair(path, `/ko${path}`);
  }

  for (const p of blogPostPages) {
    const slug = p.url.split("/blog/")[1];
    if (KO_POST_SLUGS.has(slug)) p.alternates = pair(`/blog/${slug}`, `/ko/blog/${slug}`);
  }

  return [
    ...staticPages,
    ...koPages,
    ...occupationPages,
    ...rankingPages,
    ...infoPages,
    ...blogListPage,
    ...blogCategoryPages,
    ...blogPostPages,
    ...citiesBrowsePage,
    ...relocatePage,
  ];
}
