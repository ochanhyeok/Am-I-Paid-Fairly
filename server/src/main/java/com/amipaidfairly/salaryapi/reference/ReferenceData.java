package com.amipaidfairly.salaryapi.reference;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.OptionalDouble;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

/**
 * 사이트와 같은 기준 데이터(직업·국가·모델 추정 연봉). 빌드 시 ../src/data 에서 복사된 JSON 을 읽는다.
 */
@Component
public class ReferenceData {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record OccupationRef(String slug, String title) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record CountryRef(String code, String name, String currency, double exchangeRate) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record SalaryRef(String occupationSlug, String countryCode, double estimatedSalary) {
    }

    private final Set<String> occupationSlugs;
    private final Map<String, CountryRef> countriesByCode;
    private final Map<String, Double> estimatedUsdByCell;

    public ReferenceData(ObjectMapper objectMapper) {
        List<OccupationRef> occupations = read(objectMapper, "reference/occupations.json", new TypeReference<>() {
        });
        List<CountryRef> countries = read(objectMapper, "reference/countries.json", new TypeReference<>() {
        });
        List<SalaryRef> salaries = read(objectMapper, "reference/salaries.json", new TypeReference<>() {
        });

        this.occupationSlugs = occupations.stream().map(OccupationRef::slug).collect(Collectors.toUnmodifiableSet());
        this.countriesByCode = countries.stream()
                .collect(Collectors.toUnmodifiableMap(CountryRef::code, Function.identity()));
        this.estimatedUsdByCell = salaries.stream()
                .collect(Collectors.toUnmodifiableMap(
                        s -> cellKey(s.occupationSlug(), s.countryCode()),
                        SalaryRef::estimatedSalary,
                        (a, b) -> a));
    }

    public boolean hasOccupation(String slug) {
        return occupationSlugs.contains(slug);
    }

    public Optional<CountryRef> country(String code) {
        return Optional.ofNullable(countriesByCode.get(code));
    }

    /** 모델이 추정한 연봉(USD). 없으면 empty. */
    public OptionalDouble estimatedUsd(String occupationSlug, String countryCode) {
        Double value = estimatedUsdByCell.get(cellKey(occupationSlug, countryCode));
        return value == null ? OptionalDouble.empty() : OptionalDouble.of(value);
    }

    private static String cellKey(String occupationSlug, String countryCode) {
        return occupationSlug + "|" + countryCode;
    }

    private static <T> T read(ObjectMapper mapper, String path, TypeReference<T> type) {
        try (InputStream in = new ClassPathResource(path).getInputStream()) {
            return mapper.readValue(in, type);
        } catch (IOException e) {
            throw new UncheckedIOException("기준 데이터를 읽지 못했습니다: " + path, e);
        }
    }
}
