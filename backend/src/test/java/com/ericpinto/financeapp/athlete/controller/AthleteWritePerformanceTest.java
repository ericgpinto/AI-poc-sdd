package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.time.Duration;
import java.util.List;
import java.util.UUID;
import java.util.function.Supplier;
import java.util.stream.Stream;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteWritePerformanceTest {
    private static final int TOTAL_ATHLETES = 10_000;
    private static final int SAMPLES = 20;
    private static final int P95_INDEX = SAMPLES * 95 / 100 - 1;
    private static final Duration LIMIT = Duration.ofSeconds(1);
    private static final String PATH = "/api/athletes";
    private static final String BODY = "{\"name\": \"Ana Lima\", \"position\": \"PIVOT\", \"rating\": 8.5}";
    private static final String ANY_ID = "SELECT id FROM athlete LIMIT 1";
    private static final String SEED = """
            INSERT INTO athlete (id, name, position, created_at, rating)
            SELECT gen_random_uuid(), 'Athlete ' || number, 'PIVOT',
                   TIMESTAMPTZ '2026-01-15 12:00:00Z' + number * INTERVAL '1 second',
                   CASE WHEN number % 2 = 0 THEN (number % 101) / 10.0 END
            FROM generate_series(1, ?) AS number
            """;

    private final MockMvcTester mvc;
    private final JdbcTemplate jdbcTemplate;
    private final AthleteRepository repository;

    @BeforeEach
    void seedTable() {
        repository.deleteAllInBatch();
        jdbcTemplate.update(SEED, TOTAL_ATHLETES);
    }

    @AfterEach
    void cleanTable() {
        repository.deleteAllInBatch();
    }

    @Test
    void givenTenThousandAthletes_whenOneIsRegistered_thenP95IsUnderOneSecond() {
        assertThat(p95(() -> assertThat(mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON).content(BODY))
                        .hasStatus(HttpStatus.CREATED)))
                .isLessThan(LIMIT);
    }

    @Test
    void givenTenThousandAthletes_whenOneIsChanged_thenP95IsUnderOneSecond() {
        final UUID id = jdbcTemplate.queryForObject(ANY_ID, UUID.class);
        assertThat(p95(() -> assertThat(mvc.put().uri(PATH + "/{id}", id)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(BODY))
                        .hasStatusOk()))
                .isLessThan(LIMIT);
    }

    private static Duration p95(final Supplier<?> request) {
        final List<Duration> durations =
                Stream.generate(() -> time(request)).limit(SAMPLES).sorted().toList();
        return durations.get(P95_INDEX);
    }

    private static Duration time(final Supplier<?> request) {
        final long start = System.nanoTime();
        request.get();
        return Duration.ofNanos(System.nanoTime() - start);
    }
}
