package com.amipaidfairly.salaryapi.stats;

import com.amipaidfairly.salaryapi.SalaryApiProperties;
import com.amipaidfairly.salaryapi.reference.ReferenceData;
import com.amipaidfairly.salaryapi.submission.CompanyType;
import com.amipaidfairly.salaryapi.submission.ExperienceBand;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StatsService {

    private final StatsRepository statsRepository;
    private final ReferenceData referenceData;
    private final SalaryApiProperties properties;

    public StatsService(StatsRepository statsRepository, ReferenceData referenceData, SalaryApiProperties properties) {
        this.statsRepository = statsRepository;
        this.referenceData = referenceData;
        this.properties = properties;
    }

    @Transactional(readOnly = true)
    public CellStats cell(String occupationSlug, String countryCode, ExperienceBand band, CompanyType companyType) {
        if (!referenceData.hasOccupation(occupationSlug)) {
            throw new IllegalArgumentException("알 수 없는 직업입니다: " + occupationSlug);
        }
        ReferenceData.CountryRef country = referenceData.country(countryCode)
                .orElseThrow(() -> new IllegalArgumentException("알 수 없는 국가입니다: " + countryCode));

        StatsRepository.RawStats raw = statsRepository.approvedStats(occupationSlug, countryCode, band, companyType);
        if (raw.count() < properties.minCellSize()) {
            return CellStats.unavailable(occupationSlug, countryCode, band, companyType, country.currency());
        }
        return new CellStats(occupationSlug, countryCode, band, companyType, country.currency(), true, raw.count(),
                roundToHundred(raw.p25()), roundToHundred(raw.median()), roundToHundred(raw.p75()));
    }

    /** 100 단위로 반올림해 특정 제보 금액이 그대로 드러나지 않게 한다. */
    private static Long roundToHundred(Double value) {
        return value == null ? null : Math.round(value / 100.0) * 100;
    }
}
