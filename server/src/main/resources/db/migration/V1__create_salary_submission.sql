-- 익명 연봉 제보. 이름·이메일·회사명·원본 IP·정확한 제보 일시는 저장하지 않는다.
CREATE TABLE salary_submission (
    id                    BIGSERIAL    PRIMARY KEY,
    occupation_slug       VARCHAR(100) NOT NULL,
    country_code          VARCHAR(2)     NOT NULL,
    experience_band       VARCHAR(20)  NOT NULL,
    base_salary           BIGINT       NOT NULL CHECK (base_salary > 0),
    currency              VARCHAR(3)     NOT NULL,
    total_comp            BIGINT       CHECK (total_comp IS NULL OR total_comp >= base_salary),
    company_size_band     VARCHAR(20),
    city_slug             VARCHAR(100),
    status                VARCHAR(20)  NOT NULL,
    submitted_month       DATE         NOT NULL,
    -- SHA-256(ip | 하루 단위로 메모리에서만 쓰고 버리는 솔트 | 직업 | 국가). 당일 중복 방지용
    dedupe_hash           VARCHAR(64)     NOT NULL,
    CONSTRAINT uq_salary_submission_dedupe UNIQUE (dedupe_hash)
);

CREATE INDEX idx_salary_submission_cell
    ON salary_submission (occupation_slug, country_code, experience_band)
    WHERE status = 'APPROVED';

CREATE INDEX idx_salary_submission_status ON salary_submission (status);
