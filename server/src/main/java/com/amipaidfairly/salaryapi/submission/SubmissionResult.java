package com.amipaidfairly.salaryapi.submission;

/** 제보 결과. 저장된 행의 식별자는 돌려주지 않는다. */
public record SubmissionResult(SubmissionStatus status) {
}
