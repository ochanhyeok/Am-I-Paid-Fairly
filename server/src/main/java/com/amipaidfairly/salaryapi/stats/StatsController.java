package com.amipaidfairly.salaryapi.stats;

import com.amipaidfairly.salaryapi.submission.CompanyType;
import com.amipaidfairly.salaryapi.submission.ExperienceBand;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @GetMapping("/stats")
    public CellStats stats(@RequestParam String occupation,
                           @RequestParam String country,
                           @RequestParam(required = false) ExperienceBand experience,
                           @RequestParam(required = false) CompanyType companyType) {
        return statsService.cell(occupation, country, experience, companyType);
    }
}
