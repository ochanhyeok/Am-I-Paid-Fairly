package com.amipaidfairly.salaryapi.submission;

import java.time.Clock;
import java.time.LocalDate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** 개인정보처리방침에 적은 보관 기간(3년)이 지난 제보를 하루 한 번 지운다. */
@Component
public class RetentionJob {

    static final int RETENTION_YEARS = 3;

    private static final Logger log = LoggerFactory.getLogger(RetentionJob.class);

    private final SalarySubmissionRepository repository;
    private final Clock clock;

    public RetentionJob(SalarySubmissionRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    @Scheduled(cron = "0 20 18 * * *", zone = "UTC")
    @Transactional
    public int deleteExpired() {
        // 제보는 달 단위(그 달 1일)로만 저장하므로 비교도 달 단위로 한다
        LocalDate cutoff = LocalDate.now(clock).withDayOfMonth(1).minusYears(RETENTION_YEARS);
        int deleted = repository.deleteSubmittedUpTo(cutoff);
        if (deleted > 0) {
            log.info("보관 기간이 지난 제보 {}건 삭제", deleted);
        }
        return deleted;
    }
}
