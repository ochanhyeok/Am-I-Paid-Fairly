import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPosts } from "@/data/blog-posts";
import { koBlogPosts, getKoPost, KO_BLOG_CATEGORIES } from "@/data/blog-posts-ko";
import { SITE, koCountry, KO_OCCUPATIONS } from "@/i18n/ko";
import { getSalaryEntries, getCountries } from "@/lib/data-loader";
import { formatUSD } from "@/i18n/ko-format";
import { showCalculatorLink, showVisaLink, relatedPostSlugs } from "@/lib/blog-links";

// 직업 순위 글: 상위 10개국 표(한국어 국가명)
function topTen(occupationSlug: string) {
  const byCode = new Map(getCountries().map((c) => [c.code, c]));
  return getSalaryEntries(occupationSlug)
    .map((e) => {
      const c = byCode.get(e.countryCode)!;
      return { code: e.countryCode, flag: c.flag, name: koCountry(e.countryCode, c.name), usd: e.estimatedSalary, ppp: e.pppAdjusted };
    })
    .sort((a, b) => b.usd - a.usd)
    .slice(0, 10);
}

export function generateStaticParams() {
  return koBlogPosts.map((p) => ({ slug: p.slug }));
}

export const revalidate = false;
export const dynamicParams = false;

interface PageParams {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { slug } = await params;
  const ko = getKoPost(slug);
  const en = blogPosts.find((p) => p.slug === slug);
  if (!ko || !en) return { title: "페이지를 찾을 수 없습니다" };
  const url = `${SITE}/ko/blog/${slug}`;
  const og = `/api/og?${new URLSearchParams({ title: ko.title, subtitle: "Am I Paid Fairly? 블로그" })}`;
  return {
    title: `${ko.title} | AIPF`,
    description: ko.description,
    openGraph: {
      title: ko.title,
      description: ko.description,
      url,
      type: "article",
      locale: "ko_KR",
      siteName: "Am I Paid Fairly?",
      publishedTime: en.date,
      images: [og],
    },
    twitter: { card: "summary_large_image", title: ko.title, description: ko.description, images: [og] },
    alternates: {
      canonical: url,
      languages: { en: `${SITE}/blog/${slug}`, ko: url, "x-default": `${SITE}/blog/${slug}` },
    },
  };
}

export default async function KoBlogPostPage({ params }: PageParams) {
  const { slug } = await params;
  const ko = getKoPost(slug);
  const en = blogPosts.find((p) => p.slug === slug);
  if (!ko || !en) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: ko.title,
    description: ko.description,
    inLanguage: "ko",
    datePublished: en.date,
    dateModified: en.date,
    author: { "@type": "Person", name: "오찬혁", url: `${SITE}/ko/about` },
    publisher: { "@type": "Organization", name: "Am I Paid Fairly?", url: SITE },
    mainEntityOfPage: `${SITE}/ko/blog/${slug}`,
  };

  // 같은 분류의 최신 번역 글 우선 (예전에는 모든 글에서 같은 4편이 나왔다)
  const koSlugs = new Set(koBlogPosts.map((p) => p.slug));
  const others = relatedPostSlugs(en, blogPosts, 4, koSlugs).map((s) => getKoPost(s)!);

  return keepNumbers(
    <main className="max-w-3xl mx-auto px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-slate-500 mb-6">
        <Link href="/ko" className="hover:text-slate-300">홈</Link>
        <span className="mx-2">/</span>
        <Link href="/ko/blog" className="hover:text-slate-300">블로그</Link>
      </nav>
      <p className="text-xs text-slate-500 mb-2">
        {KO_BLOG_CATEGORIES[en.category] ?? en.category} · {en.date} · 오찬혁
      </p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 leading-tight mb-4">{ko.title}</h1>
      <p className="text-lg text-slate-400 leading-relaxed mb-10">{ko.excerpt}</p>
      {en.occupationSlug && KO_OCCUPATIONS[en.occupationSlug] && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-100 mb-3">{KO_OCCUPATIONS[en.occupationSlug]} 연봉 상위 10개국</h2>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="px-3 py-2 text-left">순위</th>
                  <th className="px-3 py-2 text-left">국가</th>
                  <th className="px-3 py-2 text-right">연봉(USD)</th>
                  <th className="px-3 py-2 text-right">빅맥 환산</th>
                </tr>
              </thead>
              <tbody>
                {topTen(en.occupationSlug).map((r, i) => (
                  <tr key={r.code} className="border-t border-slate-800">
                    <td className="px-3 py-2 text-slate-500">{i + 1}</td>
                    <td className="px-3 py-2 text-slate-200">
                      <span className="whitespace-nowrap">{r.flag}&nbsp;{r.name}</span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-slate-100">{formatUSD(r.usd)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-emerald-400">{formatUSD(r.ppp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            세전 연봉 추정치입니다. 빅맥 환산은 각국 빅맥 가격 차이로 보정한 구매력 기준 금액입니다.{" "}
            <Link href={`/ko/salary/${en.occupationSlug}`} className="underline hover:text-slate-300">
              42개국 전체 보기
            </Link>
          </p>
        </section>
      )}

      <article className="space-y-10">
        {ko.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-2xl font-bold text-slate-100 mb-4">{section.heading}</h2>
            <div className="space-y-4">
              {section.paragraphs.map((p, i) => (
                <p key={i} className="text-slate-300 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}
      </article>
      {(showCalculatorLink(en) || slug.startsWith("tax-")) && (
        <Link
          href="/ko/take-home-pay-calculator"
          className="mt-10 block rounded-xl border border-emerald-800/60 bg-emerald-950/20 p-5 hover:border-emerald-600 transition-colors"
        >
          <p className="font-semibold text-slate-100">내 연봉이면 실제로 얼마가 남을까?</p>
          <p className="text-sm text-slate-400 mt-1">실수령액 계산기로 7개국 세후 금액을 나란히 비교해 보세요. →</p>
        </Link>
      )}

      {showVisaLink(en) && (
        <Link
          href="/ko/visa-salary-thresholds"
          className="mt-6 block rounded-xl border border-slate-700 bg-slate-900/40 p-5 hover:border-emerald-600 transition-colors"
        >
          <p className="font-semibold text-slate-100">나라별 취업비자 연봉 기준 한눈에 보기</p>
          <p className="text-sm text-slate-400 mt-1">영국, 독일, 네덜란드, 호주, 싱가포르, 캐나다, 일본, 미국 등 16개국 개발자 비자 기준을 비교했어요. →</p>
        </Link>
      )}

      <p className="text-xs text-slate-500 mt-10">
        이 글은 영어 원문을 번역한 것입니다.{" "}
        <Link href={`/blog/${slug}`} hrefLang="en" className="underline hover:text-slate-300">
          원문 보기
        </Link>
      </p>
      {others.length > 0 && (
        <section className="mt-12 border-t border-slate-800 pt-8">
          <h2 className="text-lg font-bold text-slate-100 mb-4">함께 읽으면 좋은 글</h2>
          <ul className="space-y-2">
            {others.map((p) => (
              <li key={p.slug}>
                <Link href={`/ko/blog/${p.slug}`} className="text-blue-400 hover:text-blue-300">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
