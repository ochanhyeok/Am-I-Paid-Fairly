import type { BlogPost } from "@/data/blog-posts";
import { ROWS as VISA_ROWS } from "@/data/visa-thresholds";

/** 비자 허브(visa-salary-thresholds)에 연결된 나라별 비자 가이드 */
const VISA_GUIDES: ReadonlySet<string> = new Set(VISA_ROWS.map((r) => r.guideSlug));

// 블로그 글 아래 도구 링크와 관련 글 선택 규칙 (영어판·한국어판 공용).
// 글 본문이 일반 텍스트라 내부 링크는 여기서만 만든다.

/** 실수령액 계산기 링크를 붙일 세금·실수령 관련 글 */
const TAX_POSTS = new Set([
  "tax-rates-100k-salary-6-countries",
  "understanding-tax-brackets-what-your-salary-really-means",
  "scandinavian-salary-trap-high-tax-countries",
  "cost-of-living-vs-salary-why-100k-isnt-always-better",
  "50000-salary-lifestyle-10-countries",
  "sf-vs-seoul-vs-london-city-salary-showdown",
  "software-engineer-salary-south-korea-2026",
  "software-engineer-take-home-pay-7-countries-2026",
  "japan-take-home-pay-by-salary-2026",
  "visa-minimum-salary-take-home-pay-2026",
]);

type PostMeta = Pick<BlogPost, "slug" | "category" | "date">;

export function showCalculatorLink(post: PostMeta): boolean {
  return TAX_POSTS.has(post.slug) || post.category === "Relocation" || post.category === "Finance";
}

export function showVisaLink(post: PostMeta): boolean {
  return post.category === "Relocation" || VISA_GUIDES.has(post.slug) || post.slug.includes("visa");
}

const TAKE_HOME_7 = "software-engineer-take-home-pay-7-countries-2026";
const JAPAN_TAKE_HOME = "japan-take-home-pay-by-salary-2026";
const VISA_FLOOR = "visa-minimum-salary-take-home-pay-2026";

/** 주제가 딱 맞는 글을 먼저 연결한다 (실수령액 글 ↔ 비자·일본·세금 글) */
function topicalPicks(slug: string): string[] {
  if (slug === VISA_FLOOR)
    return [
      "germany-eu-blue-card-software-engineer-2026",
      "uk-skilled-worker-visa-software-engineer-2026",
      "singapore-employment-pass-software-engineer-2026",
      "australia-skills-in-demand-visa-software-engineer-2026",
    ];
  if (slug === JAPAN_TAKE_HOME)
    return ["japan-work-visa-software-engineer-2026", "working-in-japan-salary-culture-living-guide-2026", TAKE_HOME_7];
  if (slug === TAKE_HOME_7)
    return ["tax-rates-100k-salary-6-countries", "software-engineer-salary-south-korea-2026", JAPAN_TAKE_HOME, VISA_FLOOR];
  const picks: string[] = [];
  if (slug.includes("japan")) picks.push(JAPAN_TAKE_HOME);
  if (VISA_GUIDES.has(slug) || slug.includes("visa")) picks.push(VISA_FLOOR);
  if (TAX_POSTS.has(slug)) picks.push(TAKE_HOME_7);
  return picks;
}

/**
 * 주제가 맞는 글을 먼저, 그다음 같은 분류의 최신 글, 모자라면 다른 분류의 최신 글로 채운다.
 * allowed가 있으면 그 안의 글만 고른다(한국어판은 번역된 글만).
 */
export function relatedPostSlugs(
  post: PostMeta,
  all: PostMeta[],
  count: number,
  allowed?: ReadonlySet<string>,
): string[] {
  const ok = (s: string) => s !== post.slug && (!allowed || allowed.has(s)) && all.some((p) => p.slug === s);
  const byDate = all
    .filter((p) => ok(p.slug))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const same = byDate.filter((p) => p.category === post.category).map((p) => p.slug);
  const other = byDate.filter((p) => p.category !== post.category).map((p) => p.slug);
  const out: string[] = [];
  for (const s of [...topicalPicks(post.slug).filter(ok), ...same, ...other]) {
    if (!out.includes(s)) out.push(s);
    if (out.length === count) break;
  }
  return out;
}
