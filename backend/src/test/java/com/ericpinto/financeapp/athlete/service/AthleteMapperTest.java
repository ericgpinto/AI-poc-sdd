package com.ericpinto.financeapp.athlete.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.athlete.dto.AthletePageResponse;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import com.ericpinto.financeapp.athlete.persistence.AthleteProfile;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.util.ReflectionTestUtils;

class AthleteMapperTest {
    private static final UUID ID = UUID.fromString("00000000-0000-0000-0000-000000000001");

    private final AthleteMapper mapper = new AthleteMapper();

    @ParameterizedTest
    @CsvSource({"2026-03-16T02:30:00Z, 2026-03-15", "2026-03-15T12:00:00Z, 2026-03-15"})
    void givenCreationInstant_whenMapped_thenRegisteredOnIsTheBrasiliaDay(
            final Instant createdAt, final LocalDate expected) {
        assertThat(mapper.toResponse(athleteCreatedAt(createdAt)).registeredOn()).isEqualTo(expected);
    }

    @Test
    void givenPageOfAthletes_whenMapped_thenKeepsContentAndPagination() {
        final AthleteEntity athlete = athleteCreatedAt(Instant.parse("2026-03-15T12:00:00Z"));
        final PageImpl<AthleteEntity> page = new PageImpl<>(List.of(athlete), PageRequest.of(1, 10), 23);
        final AthleteResponse expected =
                new AthleteResponse(ID, "Ana Lima", Position.GOALKEEPER, null, LocalDate.parse("2026-03-15"));
        assertThat(mapper.toPageResponse(page))
                .isEqualTo(new AthletePageResponse(List.of(expected), 1, 10, 23, 3));
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = "0.0")
    void givenZeroOrAbsentRating_whenMapped_thenTheyStayDifferent(final BigDecimal rating) {
        final AthleteProfile profile = new AthleteProfile("Ana Lima", Position.GOALKEEPER, rating);
        final AthleteEntity athlete = AthleteEntity.register(profile, Instant.EPOCH);
        assertThat(mapper.toResponse(athlete).rating()).isEqualTo(rating);
    }

    private static AthleteEntity athleteCreatedAt(final Instant createdAt) {
        final AthleteProfile profile = new AthleteProfile("Ana Lima", Position.GOALKEEPER, null);
        final AthleteEntity athlete = AthleteEntity.register(profile, createdAt);
        ReflectionTestUtils.setField(athlete, "id", ID);
        return athlete;
    }
}
