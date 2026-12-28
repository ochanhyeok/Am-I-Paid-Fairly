/**
 * 세후 실수령액 추정 엔진 (2026년 규정, 독신·부양가족 없음·근로소득만 가정).
 * 모든 금액은 현지 통화 연간 기준. 실제 원천징수·연말정산과 다를 수 있는 추정치다.
 */

export type TaxCountry = "US" | "GB" | "DE" | "JP" | "KR" | "SG" | "AU";
export type UsState = "none" | "CA" | "NYC";

export interface TaxLine {
  key: string;
  en: string;
  ko: string;
  amount: number;
}

export interface TaxResult {
  country: TaxCountry;
  gross: number;
  lines: TaxLine[];
  totalDeductions: number;
  net: number;
  effectiveRate: number; // 0~1
}

export interface TaxOptions {
  usState?: UsState;
  sgResident?: boolean; // 싱가포르 시민·영주권자(CPF 납부) 여부
}

export const TAX_COUNTRIES: TaxCountry[] = ["US", "GB", "DE", "JP", "KR", "SG", "AU"];

type Bracket = [upTo: number, rate: number];

// 누진 구간 세액: brackets는 [상한, 세율] 오름차순, 마지막 상한은 Infinity
function progressive(income: number, brackets: Bracket[]): number {
  let tax = 0;
  let lower = 0;
  for (const [upTo, rate] of brackets) {
    if (income <= lower) break;
    tax += (Math.min(income, upTo) - lower) * rate;
    lower = upTo;
  }
  return tax;
}

function finish(country: TaxCountry, gross: number, lines: TaxLine[]): TaxResult {
  const clean = lines.map((l) => ({ ...l, amount: Math.max(0, Math.round(l.amount)) }));
  const totalDeductions = clean.reduce((s, l) => s + l.amount, 0);
  const net = gross - totalDeductions;
  return { country, gross, lines: clean, totalDeductions, net, effectiveRate: gross > 0 ? totalDeductions / gross : 0 };
}

// ---------------- 미국 (IRS Rev. Proc. 2025-32) ----------------
const US_BRACKETS: Bracket[] = [
  [12400, 0.1],
  [50400, 0.12],
  [105700, 0.22],
  [201775, 0.24],
  [256225, 0.32],
  [640600, 0.35],
  [Infinity, 0.37],
];
// 캘리포니아 2026년 구간·표준공제 5,900·인적공제 세액 158 (FTB Tax News 2026년 10월)
const CA_BRACKETS: Bracket[] = [
  [11456, 0.01],
  [27157, 0.02],
  [42861, 0.04],
  [59498, 0.06],
  [75197, 0.08],
  [384109, 0.093],
  [460927, 0.103],
  [768213, 0.113],
  [Infinity, 0.123],
];
// 뉴욕주 2026년: 아래 다섯 구간 세율이 0.1%p씩 내렸다
const NY_BRACKETS: Bracket[] = [
  [8500, 0.039],
  [11700, 0.044],
  [13900, 0.0515],
  [80650, 0.054],
  [215400, 0.059],
  [1077550, 0.0685],
  [5000000, 0.0965],
  [25000000, 0.103],
  [Infinity, 0.109],
];
// 뉴욕주는 소득이 107,650달러를 넘으면 낮은 세율 구간의 혜택을 5만 달러에 걸쳐 회수한다(tax benefit recapture)
function nyStateTax(agi: number, taxable: number): number {
  let tax = progressive(taxable, NY_BRACKETS);
  if (agi <= 107650) return tax;
  const phase = (from: number) => Math.min(1, Math.max(0, (agi - from) / 50000));
  if (taxable <= 215400) {
    // 5.9% 단일세율까지 끌어올린다. 과세소득이 80,650 이하인 경우는 AGI 107,650 초과에서 생기지 않는다
    return tax + (taxable * 0.059 - tax) * phase(107650);
  }
  tax += 215400 * 0.059 - progressive(215400, NY_BRACKETS);
  for (let i = 5; i < NY_BRACKETS.length; i++) {
    const lower = NY_BRACKETS[i - 1][0];
    if (taxable <= lower) break;
    tax += lower * (NY_BRACKETS[i][1] - NY_BRACKETS[i - 1][1]) * phase(lower);
  }
  return tax;
}
const NYC_BRACKETS: Bracket[] = [
  [12000, 0.03078],
  [25000, 0.03762],
  [50000, 0.03819],
  [Infinity, 0.03876],
];

export function calcUS(gross: number, state: UsState = "none"): TaxResult {
  const federal = progressive(Math.max(0, gross - 16100), US_BRACKETS);
  const ss = Math.min(gross, 184500) * 0.062;
  const medicare = gross * 0.0145 + Math.max(0, gross - 200000) * 0.009;
  const lines: TaxLine[] = [
    { key: "federal", en: "Federal income tax", ko: "연방 소득세", amount: federal },
    { key: "ss", en: "Social Security (6.2%)", ko: "사회보장세(6.2%)", amount: ss },
    { key: "medicare", en: "Medicare (1.45%+)", ko: "메디케어(1.45%+)", amount: medicare },
  ];
  if (state === "CA") {
    const taxable = Math.max(0, gross - 5900);
    // 인적공제 세액은 고소득에서 줄어든다. 25만 달러를 넘으면 빼지 않는 쪽으로 단순화
    const credit = gross <= 250000 ? 158 : 0;
    const ca = Math.max(0, progressive(taxable, CA_BRACKETS) - credit) + Math.max(0, taxable - 1000000) * 0.01;
    lines.push({ key: "state", en: "California income tax", ko: "캘리포니아 주 소득세", amount: ca });
    lines.push({ key: "sdi", en: "California SDI (1.3%)", ko: "캘리포니아 장애보험 SDI(1.3%)", amount: gross * 0.013 });
  } else if (state === "NYC") {
    const ny = nyStateTax(gross, Math.max(0, gross - 8000));
    const nyc = progressive(Math.max(0, gross - 8000), NYC_BRACKETS);
    lines.push({ key: "state", en: "New York State income tax", ko: "뉴욕주 소득세", amount: ny });
    lines.push({ key: "city", en: "New York City income tax", ko: "뉴욕시 소득세", amount: nyc });
  }
  return finish("US", gross, lines);
}

// ---------------- 영국 2026/27 (잉글랜드) ----------------
export function calcGB(gross: number): TaxResult {
  const pa = Math.max(0, 12570 - Math.max(0, gross - 100000) / 2);
  const taxable = Math.max(0, gross - pa);
  const basicBand = 37700;
  const higherTop = 125140 - pa; // 추가세율 시작점(과세소득 기준)
  const tax =
    Math.min(taxable, basicBand) * 0.2 +
    Math.max(0, Math.min(taxable, Math.max(higherTop, basicBand)) - basicBand) * 0.4 +
    Math.max(0, taxable - Math.max(higherTop, basicBand)) * 0.45;
  const ni = Math.max(0, Math.min(gross, 50270) - 12570) * 0.08 + Math.max(0, gross - 50270) * 0.02;
  return finish("GB", gross, [
    { key: "income", en: "Income tax", ko: "소득세", amount: tax },
    { key: "ni", en: "National Insurance", ko: "국민보험(NI)", amount: ni },
  ]);
}

// ---------------- 독일 2026 (§32a EStG, 세율등급 I, 무자녀, 교회세 없음) ----------------
function deIncomeTax(zvE: number): number {
  const x = Math.floor(zvE);
  if (x <= 12348) return 0;
  if (x <= 17799) {
    const y = (x - 12348) / 10000;
    return Math.floor((914.51 * y + 1400) * y);
  }
  if (x <= 69878) {
    const z = (x - 17799) / 10000;
    return Math.floor((173.1 * z + 2397) * z + 1034.87);
  }
  if (x <= 277825) return Math.floor(0.42 * x - 11135.63);
  return Math.floor(0.45 * x - 19470.38);
}

export function calcDE(gross: number): TaxResult {
  const pension = Math.min(gross, 101400) * 0.093;
  const unemployment = Math.min(gross, 101400) * 0.013;
  const health = Math.min(gross, 69750) * (0.073 + 0.0145);
  const care = Math.min(gross, 69750) * 0.024; // 무자녀 가산 포함
  // 과세표준 근사: 근로소득 공제 1,230 + 특별지출 36 + 연금·건강·요양보험료 공제
  const zvE = Math.max(0, gross - 1230 - 36 - pension - health * 0.96 - care);
  const income = deIncomeTax(zvE);
  const soli = Math.max(0, Math.min(income * 0.055, (income - 20350) * 0.119));
  return finish("DE", gross, [
    { key: "income", en: "Income tax", ko: "소득세", amount: income },
    { key: "soli", en: "Solidarity surcharge", ko: "연대세", amount: soli },
    { key: "pension", en: "Pension insurance (9.3%)", ko: "연금보험(9.3%)", amount: pension },
    { key: "health", en: "Health insurance (8.75%)", ko: "건강보험(8.75%)", amount: health },
    { key: "care", en: "Long-term care (2.4%)", ko: "장기요양보험(2.4%)", amount: care },
    { key: "unemployment", en: "Unemployment insurance (1.3%)", ko: "실업보험(1.3%)", amount: unemployment },
  ]);
}

// ---------------- 일본 2026 (레이와 8년분, 협회건보 도쿄 기준, 40세 미만) ----------------
// 근거: 국세청 '令和8年4月 源泉所得税の改正のあらまし', 재무성 세제 팸플릿, 협회건보 令和8年度 요율, 후생노동성 고용보험 요율
function jpEmploymentDeduction(g: number): number {
  if (g <= 2200000) return 740000;
  if (g <= 3600000) return g * 0.3 + 80000;
  if (g <= 6600000) return g * 0.2 + 440000;
  if (g <= 8500000) return g * 0.1 + 1100000;
  return 1950000;
}
// 소득세 기초공제: 합계소득에 따라 달라진다 (2026·2027년분)
function jpBasicDeduction(totalIncome: number): number {
  if (totalIncome <= 4890000) return 1040000;
  if (totalIncome <= 6550000) return 670000;
  if (totalIncome <= 23500000) return 620000;
  if (totalIncome <= 24000000) return 480000;
  if (totalIncome <= 24500000) return 320000;
  if (totalIncome <= 25000000) return 160000;
  return 0;
}
// 주민세 기초공제는 43만 엔에서 시작해 고소득에서 줄어든다
function jpResidentBasicDeduction(totalIncome: number): number {
  if (totalIncome <= 24000000) return 430000;
  if (totalIncome <= 24500000) return 290000;
  if (totalIncome <= 25000000) return 150000;
  return 0;
}
function jpIncomeTax(t: number): number {
  let tax: number;
  if (t <= 1950000) tax = t * 0.05;
  else if (t <= 3300000) tax = t * 0.1 - 97500;
  else if (t <= 6950000) tax = t * 0.2 - 427500;
  else if (t <= 9000000) tax = t * 0.23 - 636000;
  else if (t <= 18000000) tax = t * 0.33 - 1536000;
  else if (t <= 40000000) tax = t * 0.4 - 2796000;
  else tax = t * 0.45 - 4796000;
  return Math.max(0, tax) * 1.021; // 부흥특별소득세 포함
}

export function calcJP(gross: number): TaxResult {
  const monthly = gross / 12;
  const health = Math.min(monthly, 1390000) * 12 * (0.0985 / 2 + 0.0023 / 2); // 도쿄 9.85% + 육아지원금 0.23%, 노사 절반씩
  const pension = Math.min(monthly, 650000) * 12 * 0.0915;
  const employment = gross * 0.005;
  const social = health + pension + employment;
  const income = Math.max(0, gross - jpEmploymentDeduction(gross));
  const taxableNational = Math.max(0, income - social - jpBasicDeduction(income));
  const taxableLocal = Math.max(0, income - social - jpResidentBasicDeduction(income));
  const incomeTax = jpIncomeTax(taxableNational);
  const resident = taxableLocal > 0 ? Math.max(0, taxableLocal * 0.1 - (income <= 25000000 ? 2500 : 0)) + 5000 : 0; // 조정공제 2,500엔, 균등분 5,000엔
  return finish("JP", gross, [
    { key: "income", en: "Income tax", ko: "소득세", amount: incomeTax },
    { key: "resident", en: "Resident tax (10%)", ko: "주민세(10%)", amount: resident },
    { key: "pension", en: "Employees' pension (9.15%)", ko: "후생연금(9.15%)", amount: pension },
    { key: "health", en: "Health insurance (~5%)", ko: "건강보험(약 5%)", amount: health },
    { key: "employment", en: "Employment insurance", ko: "고용보험", amount: employment },
  ]);
}

// ---------------- 한국 2026 (국민연금 상한은 2026년 7월부터 적용된 월 659만 원) ----------------
function krEarnedDeduction(g: number): number {
  let d: number;
  if (g <= 5000000) d = g * 0.7;
  else if (g <= 15000000) d = 3500000 + (g - 5000000) * 0.4;
  else if (g <= 45000000) d = 7500000 + (g - 15000000) * 0.15;
  else if (g <= 100000000) d = 12000000 + (g - 45000000) * 0.05;
  else d = 14750000 + (g - 100000000) * 0.02;
  return Math.min(d, 20000000);
}
const KR_BRACKETS: Bracket[] = [
  [14000000, 0.06],
  [50000000, 0.15],
  [88000000, 0.24],
  [150000000, 0.35],
  [300000000, 0.38],
  [500000000, 0.4],
  [1000000000, 0.42],
  [Infinity, 0.45],
];

function krIncomeTax(gross: number, taxBase: number, standardCredit: number): number {
  const computed = progressive(Math.max(0, taxBase), KR_BRACKETS);
  const credit = computed <= 1300000 ? computed * 0.55 : 715000 + (computed - 1300000) * 0.3;
  // 근로소득세액공제 한도 (소득세법 59조, 국세청 안내)
  let cap: number;
  if (gross <= 33000000) cap = 740000;
  else if (gross <= 70000000) cap = Math.max(740000 - (gross - 33000000) * 0.008, 660000);
  else if (gross <= 120000000) cap = Math.max(660000 - (gross - 70000000) * 0.5, 500000);
  else cap = Math.max(500000 - (gross - 120000000) * 0.5, 200000);
  return Math.max(0, computed - Math.min(credit, cap) - standardCredit);
}

export function calcKR(gross: number): TaxResult {
  const pension = Math.min(gross / 12, 6590000) * 12 * 0.0475;
  const health = gross * 0.03595;
  const ltc = health * 0.1314;
  const employment = gross * 0.009;
  const base = gross - krEarnedDeduction(gross) - 1500000 - pension;
  // 건강·고용보험료 소득공제와 표준세액공제 13만 원은 함께 받을 수 없어(소득세법 59조의4 9항) 유리한 쪽을 고른다
  const withInsurance = krIncomeTax(gross, base - health - ltc - employment, 0);
  const withStandard = krIncomeTax(gross, base, 130000);
  const incomeTax = Math.min(withInsurance, withStandard);
  return finish("KR", gross, [
    { key: "income", en: "Income tax", ko: "근로소득세", amount: incomeTax },
    { key: "local", en: "Local income tax (10%)", ko: "지방소득세(10%)", amount: incomeTax * 0.1 },
    { key: "pension", en: "National pension (4.75%)", ko: "국민연금(4.75%)", amount: pension },
    { key: "health", en: "Health insurance (3.595%)", ko: "건강보험(3.595%)", amount: health },
    { key: "ltc", en: "Long-term care", ko: "장기요양보험", amount: ltc },
    { key: "employment", en: "Employment insurance (0.9%)", ko: "고용보험(0.9%)", amount: employment },
  ]);
}

// ---------------- 싱가포르 YA2027 (거주자 세율) ----------------
const SG_BRACKETS: Bracket[] = [
  [20000, 0],
  [30000, 0.02],
  [40000, 0.035],
  [80000, 0.07],
  [120000, 0.115],
  [160000, 0.15],
  [200000, 0.18],
  [240000, 0.19],
  [280000, 0.195],
  [320000, 0.2],
  [500000, 0.22],
  [1000000, 0.23],
  [Infinity, 0.24],
];

export function calcSG(gross: number, resident = false): TaxResult {
  // CPF(55세 이하 근로자 20%): 월 보수 상한 S$8,000, 연간 총 보수 상한 S$102,000
  const cpf = resident ? Math.min(gross, 96000) * 0.2 : 0;
  const tax = progressive(Math.max(0, gross - 1000 - cpf), SG_BRACKETS);
  const lines: TaxLine[] = [{ key: "income", en: "Income tax", ko: "소득세", amount: tax }];
  if (resident) lines.push({ key: "cpf", en: "CPF (20%)", ko: "CPF 중앙적립기금(20%)", amount: cpf });
  return finish("SG", gross, lines);
}

// ---------------- 호주 2026-27 (거주자) ----------------
// 2026년 7월부터 둘째 구간 16% → 15%, 근로 관련 비용 표준공제 1,000달러 자동 적용 (ATO)
const AU_BRACKETS: Bracket[] = [
  [18200, 0],
  [45000, 0.15],
  [135000, 0.3],
  [190000, 0.37],
  [Infinity, 0.45],
];

export function calcAU(gross: number): TaxResult {
  const taxable = Math.max(0, gross - 1000);
  return finish("AU", gross, [
    { key: "income", en: "Income tax", ko: "소득세", amount: progressive(taxable, AU_BRACKETS) },
    { key: "medicare", en: "Medicare levy (2%)", ko: "메디케어 부담금(2%)", amount: taxable * 0.02 },
  ]);
}

export function calcTakeHome(country: TaxCountry, gross: number, opts: TaxOptions = {}): TaxResult {
  switch (country) {
    case "US":
      return calcUS(gross, opts.usState ?? "none");
    case "GB":
      return calcGB(gross);
    case "DE":
      return calcDE(gross);
    case "JP":
      return calcJP(gross);
    case "KR":
      return calcKR(gross);
    case "SG":
      return calcSG(gross, opts.sgResident ?? false);
    case "AU":
      return calcAU(gross);
  }
}

export const TAX_SOURCES: { country: TaxCountry; en: string; ko: string }[] = [
  { country: "US", en: "IRS Rev. Proc. 2025-32; SSA; California FTB and EDD; NY DTF", ko: "미국 국세청(IRS), 사회보장국, 캘리포니아 FTB·EDD, 뉴욕주 세무국" },
  { country: "GB", en: "HMRC income tax and National Insurance rates (England)", ko: "영국 국세청(HMRC) 소득세·국민보험 요율(잉글랜드)" },
  { country: "DE", en: "§32a EStG 2026 tariff; 2026 social insurance rates and ceilings", ko: "독일 소득세법 §32a 2026년 세율표, 2026년 사회보험 요율·상한" },
  { country: "JP", en: "National Tax Agency; Japan Health Insurance Association (Tokyo); Japan Pension Service", ko: "일본 국세청, 전국건강보험협회(도쿄), 일본연금기구" },
  { country: "KR", en: "National Tax Service; National Pension Service; NHIS (2026 rates)", ko: "국세청, 국민연금공단, 국민건강보험공단(2026년 요율)" },
  { country: "SG", en: "IRAS resident tax rates; CPF Board", ko: "싱가포르 국세청(IRAS) 거주자 세율, CPF 위원회" },
  { country: "AU", en: "Australian Taxation Office 2026-27 resident rates and standard deduction", ko: "호주 국세청(ATO) 2026-27 거주자 세율·표준공제" },
];
