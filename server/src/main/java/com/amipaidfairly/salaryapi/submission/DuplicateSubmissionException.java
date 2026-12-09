package com.amipaidfairly.salaryapi.submission;

public class DuplicateSubmissionException extends RuntimeException {

    public DuplicateSubmissionException() {
        super("오늘 같은 직업·국가로 이미 제보하셨습니다");
    }
}
