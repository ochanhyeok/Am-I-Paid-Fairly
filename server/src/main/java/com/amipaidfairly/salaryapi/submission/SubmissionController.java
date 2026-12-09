package com.amipaidfairly.salaryapi.submission;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SubmissionController {

    /** Next.js 서버가 실제 방문자 IP 를 담아 보내는 헤더. 내부 토큰으로 보호되는 경로에서만 신뢰한다. */
    static final String CLIENT_IP_HEADER = "X-Client-IP";

    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    @PostMapping("/submissions")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public SubmissionResult submit(@Valid @RequestBody SubmissionRequest request, HttpServletRequest http) {
        String clientIp = http.getHeader(CLIENT_IP_HEADER);
        if (clientIp == null || clientIp.isBlank()) {
            clientIp = http.getRemoteAddr();
        }
        return submissionService.submit(request, clientIp.trim());
    }
}
