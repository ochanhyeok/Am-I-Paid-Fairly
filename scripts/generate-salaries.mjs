// 국가별 연봉 추정치 생성: node scripts/generate-salaries.mjs && node scripts/generate-city-salaries.mjs
//
// 1) 미국 직업별 중위임금(BLS OEWS 2025-05)에서 시작한다.
// 2) 나라의 명목 평균임금(OECD, 현지 통화)을 시장 환율로 바꿔 미국과의 비율을 구한다. PPP 환산 임금은 쓰지 않는다.
// 3) 직업이 속한 ISCO 대분류의 임금이 그 나라 평균의 몇 배인지(ILOSTAT)를 미국과 비교해 곱한다.
// 4) 간호사·의사·교사·소프트웨어 개발자는 나라별 공식 통계가 있으면 그 값에 맞춘다.
// 원자료와 출처는 data-sources/ 에 있다. 숫자를 바꿀 때는 원자료를 고치고 다시 돌린다.
import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf-8"));
const bls = read("data-sources/bls-oews-2025.json");
const W = read("data-sources/wages.json");
const P = read("data-sources/prices.json");
const countries = read("src/data/countries.json");
const occupations = read("src/data/occupations.json");

const LATEST = "2025";
const fx = P.fx.perUSD;
const iso = W.iso3;
const wages = W.averageWage.values;
const usWage = wages.USA;
const latestYear = (o) => Object.keys(o).sort().at(-1);
const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// ---- 나라 평균임금 / 미국 평균임금 (시장 환율)
function wageUSD(c) {
  const y = latestYear(wages[iso[c.code]]);
  const local = wages[iso[c.code]][y];
  // 물가 상승이 심한 튀르키예는 그해 환율과 그해 미국 임금으로 비율을 구한다
  if (c.code === "TR") return (local / W.turkeyFx[y] / usWage[y]) * usWage[LATEST];
  return local / fx[c.currency];
}
const wageRatio = Object.fromEntries(countries.map((c) => [c.code, wageUSD(c) / usWage[LATEST]]));

// ---- ISCO 대분류별 상대 임금 (시간급·월급 자료의 기하평균)
const rel = {};
for (const [k, series] of Object.entries(W.relativeEarnings.values)) {
  rel[k] = Array.from({ length: 9 }, (_, i) => {
    const v = series.map((s) => s[i]).filter((x) => x != null);
    return v.length ? Math.exp(v.reduce((a, x) => a + Math.log(x), 0) / v.length) : null;
  });
}
const us = rel.USA;
// 한국·중국은 전문가와 기술직을 합쳐 발표하므로 미국도 두 집단을 합친 값(고용 비중 약 7:3)과 비교한다
const us23 = us[1] * 0.7 + us[2] * 0.3;
const groupRatio = {};
for (const c of countries) {
  const k = iso[c.code];
  if (!rel[k]) continue;
  groupRatio[c.code] = us.map((u, i) => {
    if (W.relativeEarnings.combined23.includes(k) && (i === 1 || i === 2)) return rel[k][1] / us23;
    return rel[k][i] == null ? null : rel[k][i] / u;
  });
}
// 자료가 튀는 나라(예: 관리자가 소수 임원뿐인 한국)는 0.65~1.3배로 제한한다.
// 자료가 없는 나라(일본·캐나다·뉴질랜드)와 빈칸은 고소득국 중앙값으로 채운다
const PEERS = ["DE", "GB", "FR", "CH", "NL", "SE", "NO", "DK", "IE", "AT", "BE", "FI", "AU"];
const peer = us.map((_, i) => median(PEERS.map((p) => groupRatio[p][i]).filter((x) => x != null)));
for (const c of countries) {
  groupRatio[c.code] = us.map((_, i) => (c.code === "US" ? 1 : clamp(groupRatio[c.code]?.[i] ?? peer[i], 0.65, 1.3)));
}

const occ = Object.fromEntries(bls.occupations.map((o) => [o.slug, o]));
const model = (o, code) => o.usMedian * wageRatio[code] * groupRatio[code][o.isco - 1];

// ---- 공식 통계 → 미국 달러. 오래된 값은 그 나라 평균임금 상승률로 2025년 수준에 맞춘다
function officialUSD(c, entry) {
  if (!entry) return null;
  const [year, value] = entry;
  if (c.code === "TR") return value / W.turkeyFx[String(year)];
  const w = wages[iso[c.code]];
  const y = latestYear(w);
  const grow = w[String(year)] && Number(y) > year ? w[y] / w[String(year)] : 1;
  return (value * grow) / fx[c.currency];
}
const O = W.official;
const nurseUS = occ.nurse.usMedian;
const factors = { nurse: {}, physician: {}, teacher: {}, tech: {} };
for (const c of countries) {
  if (c.code === "US") { for (const f of Object.values(factors)) f.US = null; continue; }
  const k = iso[c.code];
  const n = officialUSD(c, O.nurse.values[k]);
  if (n) factors.nurse[c.code] = n / nurseUS;
  const d = officialUSD(c, O.physician.values[k] ?? O.physicianSelfEmployedGP.values[k]);
  if (d) factors.physician[c.code] = d / occ.doctor.usMedian;
  const ta = O.teacherActual.values, ts = O.teacherStatutory.values;
  if (ta[k]) factors.teacher[c.code] = officialUSD(c, ta[k]) / ta.USA[1];
  else if (ts[k]) factors.teacher[c.code] = officialUSD(c, ts[k]) / ts.USA[1];
  const s = O.softwareEngineer.values[k];
  if (s) factors.tech[c.code] = officialUSD(c, s) / model(occ["software-engineer"], c.code);
}
// 개발자 통계가 없는 나라는 회귀선으로 채운다: 임금이 낮은 나라일수록 개발자 임금이 평균임금보다 크게 높다.
// ln(개발자 연봉 / 평균임금) = a + b * ln(미국 대비 평균임금), 통계가 있는 나라들과 미국으로 적합
const sweUS = occ["software-engineer"].usMedian;
const pts = Object.keys(factors.tech).filter((k) => k === "US" || factors.tech[k]).map((k) => {
  const usd = k === "US" ? sweUS : factors.tech[k] * model(occ["software-engineer"], k);
  return [Math.log(wageRatio[k]), Math.log(usd / (wageRatio[k] * usWage[LATEST]))];
});
const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
const slope = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
const fitSwe = (code) => wageRatio[code] * usWage[LATEST] * Math.exp(my + slope * (Math.log(wageRatio[code]) - mx));
const techFactor = (code) => factors.tech[code] ?? fitSwe(code) / model(occ["software-engineer"], code);

const PHYSICIANS = new Set(["doctor", "surgeon", "psychiatrist", "radiologist", "anesthesiologist"]);
const TEACHERS = new Set(["teacher", "special-education-teacher"]);

function estimate(o, category, c) {
  if (c.code === "US") return { usd: o.usMedian, basis: o.match === "none" ? "none" : "official" };
  if (o.slug === "nurse" && factors.nurse[c.code]) return { usd: o.usMedian * factors.nurse[c.code], basis: "official" };
  if (PHYSICIANS.has(o.slug) && factors.physician[c.code]) return { usd: o.usMedian * factors.physician[c.code], basis: o.slug === "doctor" ? "official" : "model" };
  if (TEACHERS.has(o.slug) && factors.teacher[c.code]) return { usd: o.usMedian * factors.teacher[c.code], basis: o.slug === "teacher" ? "official" : "model" };
  const m = model(o, c.code);
  if (category === "Tech" || o.slug === "software-architect") {
    const f = factors.tech[c.code];
    return { usd: m * techFactor(c.code), basis: f && o.slug === "software-engineer" ? "official" : "model" };
  }
  return { usd: m, basis: "model" };
}

// ---- 쓰기
const usBigMac = P.bigMac.localPrice.US;
const bigmac = countries.map((c) => {
  const local = P.bigMac.localPrice[c.code] ?? Number((usBigMac * P.bigMac.pppPerUSD[c.code]).toFixed(c.code === "IS" ? 0 : 2));
  return { countryCode: c.code, localPrice: local, dollarPrice: Number((local / fx[c.currency]).toFixed(2)) };
});
const bm = Object.fromEntries(bigmac.map((b) => [b.countryCode, b.dollarPrice]));

const salaries = [];
const official = {}; // 직업별로 공식 통계를 쓴 나라 코드
for (const oc of occupations) {
  const o = occ[oc.slug];
  if (!o) throw new Error(`BLS 자료에 없는 직업: ${oc.slug}`);
  for (const c of countries) {
    const est = estimate(o, oc.category, c);
    const usd = Math.round(est.usd);
    if (est.basis === "official" && c.code !== "US") (official[oc.slug] ??= []).push(c.code);
    salaries.push({ occupationSlug: oc.slug, countryCode: c.code, estimatedSalary: usd, pppAdjusted: Math.round((usd * bm.US) / bm[c.code]) });
  }
}
const out = (p, d, compact) => writeFileSync(join(root, p), compact ? JSON.stringify(d) : "[\n  " + d.map((x) => JSON.stringify(x)).join(",\n  ") + "\n]\n");
out("src/data/salaries.json", salaries, true);
out("src/data/salary-basis.json", official, true);
out("src/data/bigmac.json", bigmac);
out("src/data/countries.json", countries.map((c) => ({ ...c, exchangeRate: fx[c.currency], oecdAvgWage: Math.round(wageUSD(c)) })));
out("src/data/occupations.json", occupations.map(({ slug, title, category }) => ({ slug, title, category, baseUSA: occ[slug].usMedian, soc: occ[slug].soc, ...(occ[slug].match ? { blsMatch: occ[slug].match } : {}), ...(occ[slug].socTitle ? { socTitle: occ[slug].socTitle } : {}) })));

if (process.argv.includes("--report")) {
  console.log("slope", slope.toFixed(3), "n", pts.length, "peer", peer.map((x) => x.toFixed(2)).join(" "));
  const s = (slug, code) => salaries.find((e) => e.occupationSlug === slug && e.countryCode === code).estimatedSalary;
  for (const c of countries) console.log(c.code, wageRatio[c.code].toFixed(3), "tech", factors.tech[c.code]?.toFixed(2) ?? "-", ...["software-engineer", "nurse", "doctor", "teacher", "accountant", "lawyer", "chef", "electrician", "ceo", "truck-driver"].map((x) => Math.round(s(x, c.code) / 100) / 10));
}
