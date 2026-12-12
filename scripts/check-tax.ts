// 세금 엔진 회귀 확인: npx -y tsx scripts/check-tax.ts
import { calcUS, calcGB, calcDE, calcJP, calcKR, calcSG, calcAU } from "../src/lib/tax/index";

const cases: [string, number, number, number][] = [
  // [이름, 계산값, 기대값, 허용 오차]
  ["US 100k TX net", calcUS(100000).net, 79180, 50],
  ["US 100k CA net", calcUS(100000, "CA").net, 72672, 300],
  ["US 100k NYC net", calcUS(100000, "NYC").net, 70787, 300],
  ["GB 79k total", calcGB(79000).totalDeductions, 22623, 50],
  ["DE 92k net", calcDE(92000).net, 54256, 1500],
  ["JP 5.8M net", calcJP(5800000).net, 4469738, 60000],
  ["KR 55M net", calcKR(55000000).net, 46027291, 400000],
  ["KR 100M net", calcKR(100000000).net, 78590664, 800000],
  ["SG 120k tax", calcSG(120000).totalDeductions, 7835, 20],
  ["AU 153k net", calcAU(153000).net, 111992, 100],
];

let fail = 0;
for (const [name, got, want, tol] of cases) {
  const ok = Math.abs(got - want) <= tol;
  if (!ok) fail++;
  console.log(`${ok ? "OK  " : "FAIL"} ${name}: ${Math.round(got)} (expected ${want} ±${tol})`);
}
process.exit(fail ? 1 : 0);
