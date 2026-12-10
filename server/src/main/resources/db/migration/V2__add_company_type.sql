-- 회사 유형(대기업 SI, 빅테크 등). 같은 직업·국가라도 유형별로 시장이 달라서 따로 집계한다.
-- 기존 행과 선택 입력을 위해 NULL 허용.
ALTER TABLE salary_submission ADD COLUMN company_type VARCHAR(30);

CREATE INDEX idx_submission_cell_type
    ON salary_submission (occupation_slug, country_code, company_type)
    WHERE status = 'APPROVED';
