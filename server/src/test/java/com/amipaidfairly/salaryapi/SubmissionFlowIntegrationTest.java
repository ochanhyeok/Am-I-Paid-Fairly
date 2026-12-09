package com.amipaidfairly.salaryapi;

import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.amipaidfairly.salaryapi.submission.SalarySubmissionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@SpringBootTest(properties = {
        "salary-api.internal-token=test-token",
        "salary-api.manual-review-all=false"
})
@AutoConfigureMockMvc
@Testcontainers
class SubmissionFlowIntegrationTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    MockMvc mvc;

    @Autowired
    SalarySubmissionRepository repository;

    @BeforeEach
    void clean() {
        repository.deleteAll();
    }

    private static String body(long salary) {
        return """
                {"occupationSlug":"software-engineer","countryCode":"KR","experienceBand":"Y2_4",
                 "baseSalary":%d,"consent":true}
                """.formatted(salary);
    }

    private static MockHttpServletRequestBuilder submit(String ip, long salary) {
        return post("/submissions")
                .header("X-Internal-Token", "test-token")
                .header("X-Client-IP", ip)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body(salary));
    }

    private static MockHttpServletRequestBuilder stats() {
        return get("/stats").header("X-Internal-Token", "test-token")
                .param("occupation", "software-engineer").param("country", "KR");
    }

    @Test
    void 토큰이_없으면_401() throws Exception {
        mvc.perform(post("/submissions").contentType(MediaType.APPLICATION_JSON).content(body(50_000_000L)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void 헬스체크는_토큰_없이_열린다() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isOk());
    }

    @Test
    void 정상_제보는_승인되고_같은_날_중복은_409() throws Exception {
        mvc.perform(submit("10.0.0.1", 50_000_000L))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.status").value("APPROVED"));
        mvc.perform(submit("10.0.0.1", 52_000_000L))
                .andExpect(status().isConflict());
    }

    @Test
    void 이상치는_검수_대기로_저장된다() throws Exception {
        mvc.perform(submit("10.0.0.2", 5_500L))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void 동의하지_않거나_모르는_직업이면_400() throws Exception {
        mvc.perform(post("/submissions").header("X-Internal-Token", "test-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"occupationSlug":"software-engineer","countryCode":"KR","experienceBand":"Y2_4",
                                 "baseSalary":50000000,"consent":false}
                                """))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/submissions").header("X-Internal-Token", "test-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"occupationSlug":"astronaut-chef","countryCode":"KR","experienceBand":"Y2_4",
                                 "baseSalary":50000000,"consent":true}
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void 승인_제보가_5건_미만이면_집계를_숨긴다() throws Exception {
        for (int i = 1; i <= 4; i++) {
            mvc.perform(submit("10.1.0." + i, 40_000_000L + i * 1_000_000L)).andExpect(status().isAccepted());
        }
        mvc.perform(stats())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(false))
                .andExpect(jsonPath("$.sampleSize").value(nullValue()))
                .andExpect(jsonPath("$.median").value(nullValue()));
    }

    @Test
    void 승인_제보가_5건_이상이면_중앙값과_백분위를_공개한다() throws Exception {
        long[] salaries = {40_000_000L, 45_000_000L, 50_000_000L, 55_000_000L, 60_000_000L};
        for (int i = 0; i < salaries.length; i++) {
            mvc.perform(submit("10.2.0." + i, salaries[i])).andExpect(status().isAccepted());
        }
        mvc.perform(stats())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(true))
                .andExpect(jsonPath("$.sampleSize").value(5))
                .andExpect(jsonPath("$.currency").value("KRW"))
                .andExpect(jsonPath("$.median").value(50_000_000))
                .andExpect(jsonPath("$.p25").value(45_000_000))
                .andExpect(jsonPath("$.p75").value(55_000_000));
    }
}
