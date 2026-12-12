"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export interface PickerItem {
  slug: string;
  ko: string;
  en: string;
}

// 한글·영문 직업명으로 검색해 한국어 직업 페이지로 이동하는 검색창
export default function KoOccupationPicker({ items }: { items: PickerItem[] }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return items
      .filter((i) => i.ko.toLowerCase().includes(s) || i.en.toLowerCase().includes(s))
      .slice(0, 8);
  }, [q, items]);

  return (
    <div className="relative max-w-xl mx-auto">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="직업 검색 (예: 개발자, 간호사, 회계사)"
        aria-label="직업 검색"
        className="w-full rounded-xl bg-slate-900 border border-slate-700 px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
      />
      {results.length > 0 && (
        <ul className="absolute z-20 mt-2 w-full rounded-xl bg-slate-900 border border-slate-700 overflow-hidden shadow-xl">
          {results.map((r) => (
            <li key={r.slug}>
              <Link
                href={`/ko/salary/${r.slug}`}
                className="flex justify-between px-4 py-2.5 hover:bg-slate-800 text-sm"
              >
                <span className="text-slate-100">{r.ko}</span>
                <span className="text-slate-500">{r.en}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {q.trim() && results.length === 0 && (
        <p className="mt-2 text-sm text-slate-500">일치하는 직업이 없습니다. 다른 이름으로 검색해 보세요.</p>
      )}
    </div>
  );
}
