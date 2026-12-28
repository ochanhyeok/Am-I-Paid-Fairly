package com.amipaidfairly.salaryapi.submission;

import java.time.LocalDate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SalarySubmissionRepository extends JpaRepository<SalarySubmission, Long> {

    boolean existsByDedupeHash(String dedupeHash);

    @Modifying
    @Query("delete from SalarySubmission s where s.submittedMonth <= :cutoff")
    int deleteSubmittedUpTo(@Param("cutoff") LocalDate cutoff);
}
