package com.amipaidfairly.salaryapi.submission;

import org.springframework.data.jpa.repository.JpaRepository;

public interface SalarySubmissionRepository extends JpaRepository<SalarySubmission, Long> {

    boolean existsByDedupeHash(String dedupeHash);
}
