// 국가별 개발자 취업 비자 연봉 기준 (영어판·한국어판 허브 공용)

export interface VisaRow {
  countryCode: string;
  route: string;
  /** What a typical experienced software engineer must be paid, in words. */
  requirement: string;
  /** Annual threshold in local currency used for the comparison, or null when there is no fixed figure. */
  annualThreshold: number | null;
  /** The twist most guides miss. */
  catch: string;
  guideSlug: string;
}

export const ROWS: VisaRow[] = [
  {
    countryCode: "GB",
    route: "Skilled Worker visa",
    requirement: "£54,700 a year (SOC 2134 going rate); £40,000 for new entrants",
    annualThreshold: 54700,
    catch: "The headline £41,700 does not apply to developers. The going rate is higher, and the higher figure wins.",
    guideSlug: "uk-skilled-worker-visa-software-engineer-2026",
  },
  {
    countryCode: "NL",
    route: "Highly skilled migrant (kennismigrant)",
    requirement: "€5,942 a month from age 30; €4,357 under 30 (excl. 8% holiday pay)",
    annualThreshold: 5942 * 12,
    catch: "The threshold jumps about €19,000 a year at 30, so the same offer can pass at 29 and fail at 30.",
    guideSlug: "netherlands-highly-skilled-migrant-software-engineer-2026",
  },
  {
    countryCode: "DE",
    route: "EU Blue Card",
    requirement: "€45,934 a year for IT specialists (€48,109 in 2027)",
    annualThreshold: 45934,
    catch: "Most guides quote €50,700. IT roles use the reduced threshold, and permanent residence can follow in 21 months with B1 German (27 with A1).",
    guideSlug: "germany-eu-blue-card-software-engineer-2026",
  },
  {
    countryCode: "IE",
    route: "Critical Skills Employment Permit",
    requirement: "€40,904 a year with a relevant degree; €68,911 without one",
    annualThreshold: 40904,
    catch: "Without a relevant degree the bar is about €28,000 higher. Stamp 4 after 21 months.",
    guideSlug: "ireland-critical-skills-employment-permit-software-engineer-2026",
  },
  {
    countryCode: "AU",
    route: "Skills in Demand (subclass 482)",
    requirement: "A$79,423 a year (Core Skills); A$146,576 for the faster Specialist Skills stream",
    annualThreshold: 79423,
    catch: "Almost every developer offer clears the Core line. The fast Specialist lane needs A$146,576, about 11% above a typical engineer's pay.",
    guideSlug: "australia-skills-in-demand-visa-software-engineer-2026",
  },
  {
    countryCode: "DK",
    route: "Pay Limit Scheme",
    requirement: "DKK 552,000 a year; DKK 446,000 under the stricter Supplementary scheme",
    annualThreshold: 552000,
    catch: "The line rises every January 1, by DKK 38,000 in 2026. Web developers clear the main line only narrowly, and a below-average offer needs the stricter supplementary route.",
    guideSlug: "denmark-pay-limit-scheme-software-engineer-2026",
  },
  {
    countryCode: "SE",
    route: "Work permit / EU Blue Card",
    requirement: "SEK 34,470 a month (90% of the median); SEK 53,625 a month for an EU Blue Card",
    annualThreshold: 34470 * 12,
    catch: "The ordinary floor is easy, but the Blue Card line sits almost exactly at a typical developer's salary.",
    guideSlug: "sweden-work-permit-salary-requirement-software-engineer-2026",
  },
  {
    countryCode: "NO",
    route: "Skilled worker permit",
    requirement: "NOK 545,400 a year for jobs requiring a bachelor's; NOK 624,700 for a master's",
    annualThreshold: 545400,
    catch: "The floor follows what the job requires, not the applicant's degree. Typical developer pay clears both easily.",
    guideSlug: "norway-skilled-worker-salary-requirement-software-engineer-2026",
  },
  {
    countryCode: "FI",
    route: "Specialist permit / EU Blue Card",
    requirement: "€3,937 a month for either route; €1,600 for an ordinary work-based permit",
    annualThreshold: 3937 * 12,
    catch: "Missing the line by even a little sends the application to the slower ordinary route, where labour market testing can apply.",
    guideSlug: "finland-specialist-permit-eu-blue-card-software-engineer-2026",
  },
  {
    countryCode: "FR",
    route: "EU Blue Card / Talent – skilled employee",
    requirement: "€59,373 a year for the Blue Card; €39,582 for the Talent – skilled employee card",
    annualThreshold: 59373,
    catch: "Most French developers earn between the two lines, so the national Talent card is the usual route. Our French estimate runs high.",
    guideSlug: "france-talent-passport-eu-blue-card-salary-software-engineer-2026",
  },
  {
    countryCode: "ES",
    route: "EU Blue Card / highly qualified permit",
    requirement: "€41,356 a year (1.4× the average wage); €33,085 on the reduced Blue Card track",
    annualThreshold: 41356,
    catch: "The reduced €33,085 line exists only on the Blue Card, not on Spain's national highly qualified permit.",
    guideSlug: "spain-eu-blue-card-highly-qualified-salary-software-engineer-2026",
  },
  {
    countryCode: "SG",
    route: "Employment Pass",
    requirement: "S$5,600 a month at the youngest age, rising to S$10,700 at 45+ (S$6,000 to S$11,500 from 2027)",
    annualThreshold: 5600 * 12,
    catch: "The advertised minimum is for applicants around 23. Mid-career applicants face nearly double, then COMPASS points.",
    guideSlug: "singapore-employment-pass-software-engineer-2026",
  },
  {
    countryCode: "CA",
    route: "Global Talent Stream and Express Entry",
    requirement: "Prevailing wage for the role and region (national median C$56.49 an hour in Job Bank's 2025 data)",
    annualThreshold: null,
    catch: "Since November 3, 2026, Express Entry job-offer points depend on the occupation's national median wage, not on your own offer: 70 for software engineers, 50 for web developers, 100 for IT managers.",
    guideSlug: "canada-work-visa-software-engineer-2026",
  },
  {
    countryCode: "CH",
    route: "B / L permit (non-EU quota)",
    requirement: "No fixed floor: pay customary for the job and canton, within a quota of 8,500 permits a year",
    annualThreshold: null,
    catch: "The real filter is the labour market test: the employer must show no Swiss or EU candidate was available.",
    guideSlug: "switzerland-work-permit-quota-software-engineer-2026",
  },
  {
    countryCode: "JP",
    route: "Engineer/Specialist in Humanities",
    requirement: "No fixed floor: at least what a Japanese national earns in the same role",
    annualThreshold: null,
    catch: "Salary still decides the fast track: Highly Skilled Professional points or J-Skip (¥20M) can bring permanent residence in 1 to 3 years.",
    guideSlug: "japan-work-visa-software-engineer-2026",
  },
  {
    countryCode: "US",
    route: "H-1B",
    requirement: "At least the Level I prevailing wage for the metro; higher levels get more lottery entries",
    annualThreshold: null,
    catch: "The lottery is weighted by wage level since 2026: Level IV gets four entries, Level I one.",
    guideSlug: "us-h1b-weighted-lottery-software-engineer-2026",
  },
];


/** 한국어판 허브용 번역: 경로명, 연봉 요건, 함정 */
export const ROWS_KO: Record<string, { route: string; requirement: string; catch: string }> = {
  GB: {
    route: "숙련 노동자 비자(Skilled Worker)",
    requirement: "연 £54,700(SOC 2134 기준 시세), 신규 진입자는 £40,000",
    catch: "흔히 인용되는 £41,700은 개발자에게 적용되지 않습니다. 직종별 시세가 더 높고, 둘 중 높은 금액이 기준입니다.",
  },
  NL: {
    route: "고숙련 이민자(kennismigrant)",
    requirement: "30세 이상 월 €5,942, 30세 미만 €4,357 (8% 휴가수당 제외)",
    catch: "30세가 되면 기준이 연 약 €19,000 뛰어서, 같은 제안이 29세에는 통과하고 30세에는 떨어질 수 있습니다.",
  },
  DE: {
    route: "EU 블루카드",
    requirement: "IT 전문가 연 €45,934 (2027년 €48,109)",
    catch: "대부분의 가이드는 €50,700을 인용하지만 IT 직군은 낮은 기준이 적용되고, 독일어 B1이 있으면 21개월(A1은 27개월) 만에 영주권을 받을 수도 있습니다.",
  },
  IE: {
    route: "핵심 기술 고용허가(Critical Skills)",
    requirement: "관련 학위가 있으면 연 €40,904, 없으면 €68,911",
    catch: "관련 학위가 없으면 기준이 약 €28,000 높아집니다. 21개월 뒤 Stamp 4(체류 자격)를 받을 수 있습니다.",
  },
  AU: {
    route: "Skills in Demand(482 비자)",
    requirement: "연 A$79,423(Core Skills), 더 빠른 Specialist Skills는 A$146,576",
    catch: "개발자 제안은 거의 다 Core 기준을 넘습니다. 빠른 Specialist 트랙은 A$146,576으로 일반 엔지니어 연봉보다 11%쯤 높습니다.",
  },
  DK: {
    route: "급여 기준 제도(Pay Limit Scheme)",
    requirement: "연 DKK 552,000, 더 엄격한 보충 제도는 DKK 446,000",
    catch: "기준이 매년 1월 1일 오르며 2026년에는 DKK 38,000 올랐습니다. 웹 개발자는 주 기준을 겨우 넘는 정도라, 평균보다 낮은 오퍼면 보충 제도를 노려야 합니다.",
  },
  SE: {
    route: "취업허가 / EU 블루카드",
    requirement: "월 SEK 34,470(중위임금의 90%), EU 블루카드는 월 SEK 53,625",
    catch: "일반 기준은 쉽지만, 블루카드 기준은 일반 개발자 연봉과 거의 같습니다.",
  },
  NO: {
    route: "숙련 노동자 허가",
    requirement: "학사 수준 직무 연 NOK 545,400, 석사 수준 NOK 624,700",
    catch: "기준은 지원자의 학위가 아니라 직무가 요구하는 학력으로 정해집니다. 일반 개발자 연봉은 둘 다 여유 있게 넘습니다.",
  },
  FI: {
    route: "전문가 허가 / EU 블루카드",
    requirement: "두 경로 모두 월 €3,937, 일반 취업허가는 €1,600",
    catch: "조금만 모자라도 노동시장 테스트가 적용될 수 있는 느린 일반 경로로 넘어갑니다.",
  },
  FR: {
    route: "EU 블루카드 / 탤런트 – 숙련 직원",
    requirement: "블루카드 연 €59,373, 탤런트 – 숙련 직원 카드 €39,582",
    catch: "프랑스 개발자 대부분은 두 기준 사이에 있어서 국가 탤런트 카드가 일반적인 경로입니다. 이 사이트의 프랑스 추정치는 높은 편입니다.",
  },
  ES: {
    route: "EU 블루카드 / 고급 인력 허가",
    requirement: "연 €41,356(평균임금의 1.4배), 블루카드 완화 트랙은 €33,085",
    catch: "€33,085 완화 기준은 블루카드에만 있고, 스페인 국가 고급 인력 허가에는 없습니다.",
  },
  SG: {
    route: "Employment Pass",
    requirement: "가장 젊은 연령대 월 S$5,600에서 45세 이상 S$10,700까지 (2027년부터 S$6,000~S$11,500)",
    catch: "광고되는 최저액은 23세 전후 기준입니다. 경력직은 거의 두 배를 넘어야 하고, 그다음 COMPASS 점수 심사를 받습니다.",
  },
  CA: {
    route: "Global Talent Stream / Express Entry",
    requirement: "직무·지역별 시세 임금 (Job Bank 2025년 자료 기준 전국 중위 시급 C$56.49)",
    catch: "2026년 11월 3일부터 Express Entry 잡오퍼 가점은 내 오퍼 금액이 아니라 그 직업의 전국 중위임금으로 정해집니다. 소프트웨어 엔지니어 70점, 웹 개발자 50점, IT 매니저 100점.",
  },
  CH: {
    route: "B / L 허가(비EU 쿼터)",
    requirement: "고정 기준 없음: 직무·주(칸톤) 관행 수준의 임금, 연 8,500건 쿼터 안에서",
    catch: "진짜 관문은 노동시장 테스트입니다. 고용주가 스위스·EU 지원자가 없었음을 증명해야 합니다.",
  },
  JP: {
    route: "기술·인문지식·국제업무",
    requirement: "고정 기준 없음: 같은 직무의 일본인과 같은 수준 이상",
    catch: "연봉은 여전히 빠른 길을 좌우합니다. 고도전문직 포인트나 J-Skip(연 2,000만 엔)이면 1~3년 만에 영주권을 받을 수 있습니다.",
  },
  US: {
    route: "H-1B",
    requirement: "근무 지역의 Level I 시세 임금 이상, 임금 레벨이 높을수록 추첨 기회가 늘어남",
    catch: "2026년부터 추첨이 임금 레벨로 가중됩니다. Level IV는 4번, Level I은 1번 응모됩니다.",
  },
};
