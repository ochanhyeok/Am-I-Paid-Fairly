package com.amipaidfairly.salaryapi.submission;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class DedupeHasherTest {

    private final DedupeHasher hasher = new DedupeHasher();
    private final LocalDate day = LocalDate.of(2026, 12, 9);

    @Test
    void 같은_날_같은_입력이면_같은_해시다() {
        String a = hasher.hash("1.2.3.4", "software-engineer", "KR", day);
        String b = hasher.hash("1.2.3.4", "software-engineer", "KR", day);
        assertThat(a).isEqualTo(b).hasSize(64).matches("[0-9a-f]{64}");
    }

    @Test
    void IP나_직업이_다르면_다른_해시다() {
        String a = hasher.hash("1.2.3.4", "software-engineer", "KR", day);
        assertThat(hasher.hash("1.2.3.5", "software-engineer", "KR", day)).isNotEqualTo(a);
        assertThat(hasher.hash("1.2.3.4", "data-scientist", "KR", day)).isNotEqualTo(a);
    }

    @Test
    void 날짜가_바뀌면_솔트가_바뀌어_해시도_달라진다() {
        String a = hasher.hash("1.2.3.4", "software-engineer", "KR", day);
        String b = hasher.hash("1.2.3.4", "software-engineer", "KR", day.plusDays(1));
        assertThat(b).isNotEqualTo(a);
    }
}
