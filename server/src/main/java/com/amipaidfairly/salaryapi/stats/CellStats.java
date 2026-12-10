package com.amipaidfairly.salaryapi.stats;

import com.amipaidfairly.salaryapi.submission.CompanyType;
import com.amipaidfairly.salaryapi.submission.ExperienceBand;

/**
 * 한 칸(직업 × 국가, 선택적으로 경력 구간·회사 유형)의 공개 집계.
 * 승인 제보가 최소 표본 수 미만이면 available=false 이고 수치는 모두 null 이다(표본 수도 숨긴다).
 */
public record CellStats(
        String occupationSlug,
        String countryCode,
        ExperienceBand experienceBand,
        CompanyType companyType,
        String currency,
        boolean available,
        Integer sampleSize,
        Long p25,
        Long median,
        Long p75
) {
    static CellStats unavailable(String occupationSlug, String countryCode, ExperienceBand band,
                                 CompanyType companyType, String currency) {
        return new CellStats(occupationSlug, countryCode, band, companyType, currency, false, null, null, null, null);
    }
}
