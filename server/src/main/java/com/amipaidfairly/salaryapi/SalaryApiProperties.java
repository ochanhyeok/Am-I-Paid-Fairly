package com.amipaidfairly.salaryapi;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * application.yml 의 salary-api.* 설정.
 *
 * @param internalToken     Next.js 서버만 알고 있는 공유 비밀. 비어 있으면 모든 요청을 거부한다(fail closed).
 * @param manualReviewAll   true 면 자동 검사를 통과해도 전부 PENDING 으로 저장한다(초기 운영 단계).
 * @param minCellSize       집계를 공개하는 최소 승인 제보 수.
 * @param outlierLowRatio   모델 추정치 대비 이 비율 미만이면 이상치.
 * @param outlierHighRatio  모델 추정치 대비 이 비율 초과면 이상치.
 */
@ConfigurationProperties("salary-api")
public record SalaryApiProperties(
        String internalToken,
        boolean manualReviewAll,
        int minCellSize,
        double outlierLowRatio,
        double outlierHighRatio
) {
}
