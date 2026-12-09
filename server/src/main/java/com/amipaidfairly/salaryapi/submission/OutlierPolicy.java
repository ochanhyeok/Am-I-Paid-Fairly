package com.amipaidfairly.salaryapi.submission;

import com.amipaidfairly.salaryapi.SalaryApiProperties;
import com.amipaidfairly.salaryapi.reference.ReferenceData;
import java.util.OptionalDouble;
import org.springframework.stereotype.Component;

/**
 * 모델 추정치와 크게 다른 제보를 이상치로 본다. 이상치는 거절하지 않고 수동 검수로 보낸다.
 * (예: 한국에서 연봉을 '만원' 단위로 5,500 처럼 입력한 경우)
 */
@Component
public class OutlierPolicy {

    private final ReferenceData referenceData;
    private final SalaryApiProperties properties;

    public OutlierPolicy(ReferenceData referenceData, SalaryApiProperties properties) {
        this.referenceData = referenceData;
        this.properties = properties;
    }

    public boolean isOutlier(String occupationSlug, ReferenceData.CountryRef country, long baseSalaryLocal) {
        OptionalDouble estimateUsd = referenceData.estimatedUsd(occupationSlug, country.code());
        if (estimateUsd.isEmpty() || estimateUsd.getAsDouble() <= 0 || country.exchangeRate() <= 0) {
            // 비교 기준이 없으면 사람이 본다
            return true;
        }
        double submittedUsd = baseSalaryLocal / country.exchangeRate();
        double ratio = submittedUsd / estimateUsd.getAsDouble();
        return ratio < properties.outlierLowRatio() || ratio > properties.outlierHighRatio();
    }
}
