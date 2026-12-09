"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

interface Props {
  slug: string;
  title: string;
}

export default function BlogShareButtons({ slug, title }: Props) {
  const [copied, setCopied] = useState(false);
  const url = `https://amipaidfairly.com/blog/${slug}`;
  const encodedTitle = encodeURIComponent(title);
  const encodedUrl = encodeURIComponent(url);

  function handleCopy() {
    navigator.clipboard.writeText(url).then(() => {
      trackEvent("share", { method: "copy_link", content_type: "blog", item_id: slug });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex items-center gap-2 mt-4">
      <span className="text-slate-600 text-xs">Share:</span>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        onClick={() => trackEvent("share", { method: "x", content_type: "blog", item_id: slug })}
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 rounded-lg bg-slate-800/50 border border-dark-border hover:border-slate-600 text-slate-400 hover:text-slate-200 transition-colors"
        aria-label="Share on X (Twitter)"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        onClick={() => trackEvent("share", { method: "linkedin", content_type: "blog", item_id: slug })}
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 rounded-lg bg-slate-800/50 border border-dark-border hover:border-slate-600 text-slate-400 hover:text-slate-200 transition-colors"
        aria-label="Share on LinkedIn"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      </a>
      <button
        onClick={handleCopy}
        className="p-2 rounded-lg bg-slate-800/50 border border-dark-border hover:border-slate-600 text-slate-400 hover:text-slate-200 transition-colors"
        aria-label="Copy link"
      >
        {copied ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        )}
      </button>
      {copied && <span className="text-emerald-400 text-xs">Copied!</span>}
    </div>
  );
}
