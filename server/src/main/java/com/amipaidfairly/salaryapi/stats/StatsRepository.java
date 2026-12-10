package com.amipaidfairly.salaryapi.stats;

import com.amipaidfairly.salaryapi.submission.CompanyType;
import com.amipaidfairly.salaryapi.submission.ExperienceBand;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

/** 집계는 DB 에서 끝내고 개별 행은 애플리케이션으로 가져오지 않는다. */
@Repository
public class StatsRepository {

    record RawStats(int count, Double p25, Double median, Double p75) {
    }

    private final NamedParameterJdbcTemplate jdbc;

    public StatsRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    RawStats approvedStats(String occupationSlug, String countryCode, ExperienceBand band, CompanyType companyType) {
        String sql = """
                SELECT count(*) AS n,
                       percentile_cont(0.25) WITHIN GROUP (ORDER BY base_salary) AS p25,
                       percentile_cont(0.5)  WITHIN GROUP (ORDER BY base_salary) AS p50,
                       percentile_cont(0.75) WITHIN GROUP (ORDER BY base_salary) AS p75
                FROM salary_submission
                WHERE status = 'APPROVED'
                  AND occupation_slug = :occupation
                  AND country_code = :country
                  AND (CAST(:band AS varchar) IS NULL OR experience_band = CAST(:band AS varchar))
                  AND (CAST(:companyType AS varchar) IS NULL OR company_type = CAST(:companyType AS varchar))
                """;
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("occupation", occupationSlug)
                .addValue("country", countryCode)
                .addValue("band", band == null ? null : band.name())
                .addValue("companyType", companyType == null ? null : companyType.name());
        return jdbc.queryForObject(sql, params, (rs, i) -> new RawStats(
                rs.getInt("n"),
                (Double) rs.getObject("p25"),
                (Double) rs.getObject("p50"),
                (Double) rs.getObject("p75")));
    }
}
