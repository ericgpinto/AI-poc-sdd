package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.time.Duration;
import java.util.List;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteListPerformanceTest {
    private static final int TOTAL_ATHLETES = 10_000;
    private static final int SAMPLES = 20;
    private static final int P95_INDEX = SAMPLES * 95 / 100 - 1;
    private static final Duration LIMIT = Duration.ofSeconds(1);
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

    @ParameterizedTest
    @ValueSource(ints = {0, 500, 999})
    void givenTenThousandAthletes_whenPageIsListed_thenP95IsUnderOneSecond(final int page) {
        final List<Duration> durations =
                IntStream.range(0, SAMPLES).mapToObj(sample -> timeListing(page)).sorted().toList();
        assertThat(durations.get(P95_INDEX)).isLessThan(LIMIT);
    }

    private Duration timeListing(final int page) {
        final long start = System.nanoTime();
        assertThat(mvc.get().uri("/api/athletes").param("page", String.valueOf(page)))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.page")
                .isEqualTo(page);
        return Duration.ofNanos(System.nanoTime() - start);
    }
}
