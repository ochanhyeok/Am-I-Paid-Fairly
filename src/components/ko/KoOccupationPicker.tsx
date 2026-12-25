"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export interface PickerItem {
  slug: string;
  ko: string;
  en: string;
}

// 사람들이 실제로 치는 말. 예전에는 "개발자"를 쳐도 소프트웨어 엔지니어가 안 나왔다
const ALIASES: Record<string, string> = {
  "software-engineer": "개발자 프로그래머 백엔드 프론트엔드 sw 소프트웨어개발자 풀스택",
  "web-developer": "프론트엔드 웹개발",
  "mobile-developer": "앱개발자 ios 안드로이드",
  "ai-engineer": "인공지능",
  "machine-learning-engineer": "머신러닝 딥러닝 ml",
  "devops-engineer": "sre 인프라 클라우드",
  "data-scientist": "데이터분석가 데이터과학자",
  "doctor": "의사 내과의사 일반의",
  "nurse": "간호사 rn",
  "teacher": "교사 선생님",
  "lawyer": "변호사",
  "accountant": "회계사 cpa",
  "pilot": "파일럿 기장 조종사",
  "flight-attendant": "스튜어디스 승무원",
  "human-resources-manager": "인사 hr",
};
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, "");

// 한글·영문 직업명으로 검색해 한국어 직업 페이지로 이동하는 검색창
export default function KoOccupationPicker({ items }: { items: PickerItem[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const s = norm(q); // "웹개발자"와 "웹 개발자"를 같게 본다
    if (!s) return [];
    const score = (i: PickerItem) => {
      const alias = (ALIASES[i.slug] ?? "").split(" ").filter(Boolean);
      if (norm(i.ko) === s || alias.includes(s)) return 0;
      if (norm(i.ko).startsWith(s)) return 1;
      if (norm(i.ko).includes(s) || norm(i.en).includes(s)) return 2;
      return alias.some((a) => a.startsWith(s)) ? 3 : 9;
    };
    return items
      .map((i) => ({ i, n: score(i) }))
      .filter((x) => x.n < 9)
      .sort((a, b) => a.n - b.n)
      .slice(0, 8)
      .map((x) => x.i);
  }, [q, items]);

  return (
    <div className="relative max-w-xl mx-auto">
      <input
        type="search"
        enterKeyHint="search"
        value={q}
        onKeyDown={(e) => {
          // 한글 조합 중의 Enter는 글자 확정이다
          if (e.key === "Enter" && !e.nativeEvent.isComposing && results[0]) router.push(`/ko/salary/${results[0].slug}`);
        }}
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
                className="flex justify-between gap-3 px-4 py-2.5 hover:bg-slate-800 text-sm"
              >
                <span className="text-slate-100">{r.ko}</span>
                <span className="text-right text-slate-500">{r.en}</span>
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
