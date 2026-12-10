package com.amipaidfairly.salaryapi.submission;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

/**
 * 제보 요청. 통화는 받지 않고 국가 기본 통화로 정한다(입력 실수 방지).
 */
public record SubmissionRequest(
        @NotBlank @Pattern(regexp = "[a-z0-9-]{1,100}") String occupationSlug,
        @NotBlank @Pattern(regexp = "[A-Z]{2}") String countryCode,
        @NotNull ExperienceBand experienceBand,
        @NotNull @Positive @Max(100_000_000_000L) Long baseSalary,
        @Positive @Max(100_000_000_000L) Long totalComp,
        CompanySizeBand companySizeBand,
        CompanyType companyType,
        @Pattern(regexp = "[a-z0-9-]{1,100}") String citySlug,
        @AssertTrue(message = "익명 통계 활용에 동의해야 합니다") boolean consent
) {
}
