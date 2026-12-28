// 세금 엔진 검증: npx -y tsx scripts/check-tax.ts
// 기대값은 엔진 출력이 아니라 공식 세율표로 따로 계산한 값이다. 규정이 바뀌면 출처부터 다시 확인하고 고친다.
import { calcUS, calcGB, calcDE, calcJP, calcKR, calcSG, calcAU, type TaxResult } from "../src/lib/tax/index";

const line = (r: TaxResult, key: string) => r.lines.find((l) => l.key === key)!.amount;

const cases: [string, number, number, number][] = [
  // [이름, 계산값, 기대값, 허용 오차]
  ["US 100k 주세 없음", calcUS(100000).net, 79180, 1],
  // FTB 2026 Schedule X: 과세소득 94,100 → 3,310.88 + 9.3% × 18,903 − 인적공제 158
  ["US CA 100k 주 소득세", line(calcUS(100000, "CA"), "state"), 4911, 1],
  ["US CA 140k", calcUS(140000, "CA").net, 96505, 2],
  // 뉴욕주 2026년 인하 세율 + 107,650달러 초과 회수
  ["US NYC 100k", calcUS(100000, "NYC").net, 70879, 2],
  ["US NYC 140k", calcUS(140000, "NYC").net, 94377, 2],
  ["GB 79k 공제", calcGB(79000).totalDeductions, 22623, 50],
  ["DE 92k", calcDE(92000).net, 54256, 1500],
  // 일본 2026년분: 기초공제 104만/67만/62만 엔, 도쿄 건강보험 9.85% + 지원금 0.23%, 고용보험 0.5%
  ["JP 500만", calcJP(5000000).net, 3932300, 5],
  ["JP 580만", calcJP(5800000).net, 4517585, 5],
  ["JP 800만", calcJP(8000000).net, 5953200, 5],
  ["JP 1000만", calcJP(10000000).net, 7272706, 5],
  // 한국 2026년: 국민연금 상한 659만 원, 근로소득세액공제 한도 20만~74만 원, 표준세액공제와 보험료 공제 중복 없음
  ["KR 5500만", calcKR(55000000).net, 45884292, 5],
  ["KR 1억", calcKR(100000000).net, 78355369, 5],
  ["KR 1.5억", calcKR(150000000).net, 109202715, 5],
  ["SG 120k 세금", calcSG(120000).totalDeductions, 7835, 20],
  // 호주 2026-27: ATO 예시 세액(과세소득 60,000 → 8,520)
  ["AU 과세소득 60k 소득세", line(calcAU(61000), "income"), 8520, 1],
  ["AU 153k", calcAU(153000).net, 112650, 2],
];

let fail = 0;
for (const [name, got, want, tol] of cases) {
  const ok = Math.abs(got - want) <= tol;
  if (!ok) fail++;
  console.log(`${ok ? "OK  " : "FAIL"} ${name}: ${Math.round(got)} (기대 ${want} ±${tol})`);
}
process.exit(fail ? 1 : 0);
