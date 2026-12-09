package com.amipaidfairly.salaryapi.submission;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.HexFormat;
import org.springframework.stereotype.Component;

/**
 * 당일 중복 제보를 막기 위한 해시.
 * <p>
 * 솔트는 날짜마다 새로 만든 무작위 값이고 메모리에만 있다. 날짜가 바뀌거나 서버가 재시작되면 이전 솔트는
 * 사라지므로, 저장된 해시를 운영자도 IP 로 되돌릴 수 없다. 재시작 직후에는 같은 날 중복이 한 번 더 들어올
 * 수 있지만, 익명성을 우선해 이를 받아들인다.
 */
@Component
public class DedupeHasher {

    private final SecureRandom random = new SecureRandom();
    private LocalDate saltDate;
    private byte[] salt;

    public synchronized String hash(String clientIp, String occupationSlug, String countryCode, LocalDate today) {
        if (!today.equals(saltDate)) {
            salt = new byte[32];
            random.nextBytes(salt);
            saltDate = today;
        }
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            digest.update(salt);
            digest.update(String.join("|", clientIp, occupationSlug, countryCode).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest.digest());
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
