package com.amipaidfairly.salaryapi.submission;

/**
 * 회사 유형. 규모({@link CompanySizeBand})와 별개로, 어떤 시장에서 일하는지를 나타낸다.
 * 한국이라면 대기업 SI, 중소 SI, 네카라쿠배, 금융, 스타트업이 서로 다른 연봉 시장이다.
 */
public enum CompanyType {
    /** 대기업 계열 IT 서비스·SI (예: 삼성SDS, LG CNS). */
    LARGE_IT_SERVICES,
    /** 중소 SI·SM·외주 에이전시. */
    SMALL_IT_SERVICES,
    /** 빅테크·플랫폼 기업 (예: 네이버, 카카오, 쿠팡). */
    BIG_TECH,
    /** 은행·증권·보험·핀테크·인터넷은행. */
    FINANCE,
    /** 스타트업. */
    STARTUP,
    /** 글로벌 기업의 현지 법인. */
    GLOBAL_COMPANY,
    /** 그 밖의 일반 기업 사내 개발 조직. */
    OTHER_IN_HOUSE
}
