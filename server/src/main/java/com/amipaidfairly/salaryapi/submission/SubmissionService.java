package com.amipaidfairly.salaryapi.submission;

import com.amipaidfairly.salaryapi.SalaryApiProperties;
import com.amipaidfairly.salaryapi.reference.ReferenceData;
import java.time.Clock;
import java.time.LocalDate;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SubmissionService {

    private final SalarySubmissionRepository repository;
    private final ReferenceData referenceData;
    private final DedupeHasher dedupeHasher;
    private final OutlierPolicy outlierPolicy;
    private final SalaryApiProperties properties;
    private final Clock clock;

    public SubmissionService(SalarySubmissionRepository repository, ReferenceData referenceData,
                             DedupeHasher dedupeHasher, OutlierPolicy outlierPolicy,
                             SalaryApiProperties properties, Clock clock) {
        this.repository = repository;
        this.referenceData = referenceData;
        this.dedupeHasher = dedupeHasher;
        this.outlierPolicy = outlierPolicy;
        this.properties = properties;
        this.clock = clock;
    }

    @Transactional
    public SubmissionResult submit(SubmissionRequest request, String clientIp) {
        if (!referenceData.hasOccupation(request.occupationSlug())) {
            throw new IllegalArgumentException("알 수 없는 직업입니다: " + request.occupationSlug());
        }
        ReferenceData.CountryRef country = referenceData.country(request.countryCode())
                .orElseThrow(() -> new IllegalArgumentException("알 수 없는 국가입니다: " + request.countryCode()));
        if (request.totalComp() != null && request.totalComp() < request.baseSalary()) {
            throw new IllegalArgumentException("총보상은 기본 연봉 이상이어야 합니다");
        }

        LocalDate today = LocalDate.now(clock);
        String dedupeHash = dedupeHasher.hash(clientIp, request.occupationSlug(), country.code(), today);
        if (repository.existsByDedupeHash(dedupeHash)) {
            throw new DuplicateSubmissionException();
        }

        boolean outlier = outlierPolicy.isOutlier(request.occupationSlug(), country, request.baseSalary());
        SubmissionStatus status = (properties.manualReviewAll() || outlier)
                ? SubmissionStatus.PENDING
                : SubmissionStatus.APPROVED;

        SalarySubmission submission = SalarySubmission.create(
                request.occupationSlug(), country.code(), request.experienceBand(),
                request.baseSalary(), country.currency(), request.totalComp(),
                request.companySizeBand(), request.companyType(), request.citySlug(), status, today, dedupeHash);
        try {
            repository.saveAndFlush(submission);
        } catch (DataIntegrityViolationException e) {
            // 동시에 들어온 같은 제보가 유니크 제약에 걸린 경우
            throw new DuplicateSubmissionException();
        }
        return new SubmissionResult(status);
    }
}
