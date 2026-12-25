import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts } from "@/data/blog-posts";
import { koBlogPosts, KO_BLOG_CATEGORIES } from "@/data/blog-posts-ko";
import { SITE } from "@/i18n/ko";

const title = "블로그 — 해외 연봉·비자·이주 가이드 | AIPF";
const description = "나라별 연봉 비교, 개발자 해외 취업 비자, 세금과 생활비까지 데이터로 정리한 글을 한국어로 읽어 보세요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE}/ko/blog`,
    languages: { en: `${SITE}/blog`, ko: `${SITE}/ko/blog`, "x-default": `${SITE}/blog` },
  },
  openGraph: { title, description, url: `${SITE}/ko/blog`, siteName: "Am I Paid Fairly?", locale: "ko_KR", type: "website" },
};

export default function KoBlogIndex() {
  const enBySlug = new Map(blogPosts.map((p) => [p.slug, p]));
  const posts = koBlogPosts
    .map((ko) => ({ ko, en: enBySlug.get(ko.slug)! }))
    .filter((p) => p.en)
    .sort((a, b) => b.en.date.localeCompare(a.en.date));

  return keepNumbers(
    <main className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 mb-3">블로그</h1>
      <p className="text-slate-400 mb-10">
        영어로 쓴 글을 차례로 한국어로 옮기고 있습니다. 아직 번역되지 않은 글은{" "}
        <Link href="/blog" hrefLang="en" className="text-blue-400 hover:text-blue-300 underline">
          영어 블로그
        </Link>
        에서 볼 수 있습니다.
      </p>
      <div className="space-y-4">
        {posts.map(({ ko, en }) => (
          <Link
            key={ko.slug}
            href={`/ko/blog/${ko.slug}`}
            className="block rounded-xl border border-slate-800 bg-slate-900/50 p-5 hover:border-slate-600 transition-colors"
          >
            <p className="text-xs text-slate-500 mb-1">
              {KO_BLOG_CATEGORIES[en.category] ?? en.category} · {en.date}
            </p>
            <h2 className="text-lg font-bold text-slate-100 mb-2">{ko.title}</h2>
            <p className="text-sm text-slate-400 leading-relaxed">{ko.excerpt}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
