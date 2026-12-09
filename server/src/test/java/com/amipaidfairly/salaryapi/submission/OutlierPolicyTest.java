package com.amipaidfairly.salaryapi.submission;

import static org.assertj.core.api.Assertions.assertThat;

import com.amipaidfairly.salaryapi.SalaryApiProperties;
import com.amipaidfairly.salaryapi.reference.ReferenceData;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

class OutlierPolicyTest {

    private final ReferenceData referenceData = new ReferenceData(new ObjectMapper());
    private final OutlierPolicy policy = new OutlierPolicy(referenceData,
            new SalaryApiProperties("t", false, 5, 0.3, 3.0));
    private final ReferenceData.CountryRef korea = referenceData.country("KR").orElseThrow();

    @Test
    void 일반_시장_연봉은_이상치가_아니다() {
        // 모델 추정치(약 9,600만 원)의 0.5배 수준
        assertThat(policy.isOutlier("software-engineer", korea, 50_000_000L)).isFalse();
    }

    @Test
    void 만원_단위로_잘못_입력하면_이상치다() {
        assertThat(policy.isOutlier("software-engineer", korea, 5_500L)).isTrue();
    }

    @Test
    void 추정치의_3배를_넘으면_이상치다() {
        assertThat(policy.isOutlier("software-engineer", korea, 500_000_000L)).isTrue();
    }

    @Test
    void 추정치가_없는_조합은_사람이_검수한다() {
        assertThat(policy.isOutlier("no-such-job", korea, 50_000_000L)).isTrue();
    }
}
