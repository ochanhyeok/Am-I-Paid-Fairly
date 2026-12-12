import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPosts } from "@/data/blog-posts";
import { koBlogPosts, getKoPost, KO_BLOG_CATEGORIES } from "@/data/blog-posts-ko";
import { SITE } from "@/i18n/ko";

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

  const others = koBlogPosts.filter((p) => p.slug !== slug).slice(0, 4);

  return (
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
      <p className="text-xs text-slate-500 mt-10">
        이 글은 영어 원문을 번역한 것입니다.{" "}
        <Link href={`/blog/${slug}`} hrefLang="en" className="underline hover:text-slate-300">
          원문 보기
        </Link>
      </p>
      {others.length > 0 && (
        <section className="mt-12 border-t border-slate-800 pt-8">
          <h2 className="text-lg font-bold text-slate-100 mb-4">다른 글</h2>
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
