import Link from "next/link";
import { KO_OCCUPATIONS } from "@/i18n/ko";
import ConsentButton from "@/components/ConsentButton";

const POPULAR = [
  "software-engineer",
  "data-scientist",
  "ai-engineer",
  "nurse",
  "doctor",
  "accountant",
  "teacher",
  "pilot",
];

export default function KoFooter() {
  return (
    <footer className="break-keep border-t border-dark-border bg-slate-950 mt-auto">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 text-sm mb-8">
          <div>
            <h4 className="text-slate-300 font-semibold mb-3">인기 직업 연봉</h4>
            <ul className="space-y-1.5">
              {POPULAR.map((slug) => (
                <li key={slug}>
                  <Link
                    href={`/ko/salary/${slug}`}
                    className="text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {KO_OCCUPATIONS[slug]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-slate-300 font-semibold mb-3">둘러보기</h4>
            <ul className="space-y-1.5">
              {[
                ["홈", "/ko"],
                ["연봉 익명 제보", "/ko/report-salary"],
                ["실수령액 계산기", "/ko/take-home-pay-calculator"],
                ["10년 자산 시뮬레이터", "/ko/savings-simulator"],
                ["이번 달 환율로 본 해외 연봉", "/ko/fx-salary-report"],
                ["해외 오퍼 비교기", "/ko/offer-comparison"],
                ["연봉 퀴즈", "/ko/salary-quiz"],
                ["국가별 연봉", "/ko/countries"],
                ["비자 연봉 기준", "/ko/visa-salary-thresholds"],
                ["소개", "/ko/about"],
                ["개인정보처리방침", "/ko/privacy"],
                ["블로그", "/ko/blog"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-slate-500 hover:text-slate-300 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-slate-300 font-semibold mb-3">English</h4>
            <ul className="space-y-1.5">
              {[
                ["Home", "/"],
                ["About", "/about"],
                ["Contact", "/contact"],
                ["Terms of Service", "/terms"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-slate-500 hover:text-slate-300 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-dark-border pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-slate-600 text-xs">&copy; {new Date().getFullYear()} Am I Paid Fairly? · <ConsentButton label="쿠키 설정" className="underline hover:text-slate-300" /></p>
          <p className="text-slate-600 text-xs text-center">
            OECD·미국 노동통계국(BLS) 자료 기반 추정치이며, 일부 국가는 공식 통계로 보정했습니다. 재무 자문이 아닙니다.
          </p>
        </div>
      </div>
    </footer>
  );
}
