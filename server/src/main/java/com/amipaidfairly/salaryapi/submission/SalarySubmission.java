package com.amipaidfairly.salaryapi.submission;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "salary_submission")
public class SalarySubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "occupation_slug", nullable = false, length = 100)
    private String occupationSlug;

    @Column(name = "country_code", nullable = false, length = 2)
    private String countryCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "experience_band", nullable = false, length = 20)
    private ExperienceBand experienceBand;

    @Column(name = "base_salary", nullable = false)
    private long baseSalary;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "total_comp")
    private Long totalComp;

    @Enumerated(EnumType.STRING)
    @Column(name = "company_size_band", length = 20)
    private CompanySizeBand companySizeBand;

    @Enumerated(EnumType.STRING)
    @Column(name = "company_type", length = 30)
    private CompanyType companyType;

    @Column(name = "city_slug", length = 100)
    private String citySlug;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private SubmissionStatus status;

    /** 일자 없이 그 달의 1일로만 저장한다. */
    @Column(name = "submitted_month", nullable = false)
    private LocalDate submittedMonth;

    @Column(name = "dedupe_hash", nullable = false, length = 64)
    private String dedupeHash;

    protected SalarySubmission() {
    }

    public static SalarySubmission create(String occupationSlug, String countryCode, ExperienceBand experienceBand,
                                          long baseSalary, String currency, Long totalComp,
                                          CompanySizeBand companySizeBand, CompanyType companyType,
                                          String citySlug,
                                          SubmissionStatus status, LocalDate today, String dedupeHash) {
        SalarySubmission s = new SalarySubmission();
        s.occupationSlug = occupationSlug;
        s.countryCode = countryCode;
        s.experienceBand = experienceBand;
        s.baseSalary = baseSalary;
        s.currency = currency;
        s.totalComp = totalComp;
        s.companySizeBand = companySizeBand;
        s.companyType = companyType;
        s.citySlug = citySlug;
        s.status = status;
        s.submittedMonth = today.withDayOfMonth(1);
        s.dedupeHash = dedupeHash;
        return s;
    }

    public Long getId() {
        return id;
    }

    public SubmissionStatus getStatus() {
        return status;
    }

    public LocalDate getSubmittedMonth() {
        return submittedMonth;
    }
}
