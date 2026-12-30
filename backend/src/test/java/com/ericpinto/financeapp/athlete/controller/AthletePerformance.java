package com.ericpinto.financeapp.athlete.controller;

import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.time.Duration;
import java.util.List;
import java.util.stream.Stream;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
final class AthletePerformance {
    static final Duration LIMIT = Duration.ofSeconds(1);
    private static final int TOTAL_ATHLETES = 10_000;
    private static final int SAMPLES = 20;
    private static final int P95_INDEX = SAMPLES * 95 / 100 - 1;
    private static final String SEED = """
            INSERT INTO athlete (id, name, position, created_at, rating)
            SELECT gen_random_uuid(), 'Athlete ' || number, 'PIVOT',
                   TIMESTAMPTZ '2026-01-15 12:00:00Z' + number * INTERVAL '1 second',
                   CASE WHEN number % 2 = 0 THEN (number % 101) / 10.0 END
            FROM generate_series(1, ?) AS number
            """;

    static void seed(final AthleteRepository repository, final JdbcTemplate jdbcTemplate) {
        repository.deleteAllInBatch();
        jdbcTemplate.update(SEED, TOTAL_ATHLETES);
    }

    static Duration p95(final Runnable request) {
        final List<Duration> durations =
                Stream.generate(() -> time(request)).limit(SAMPLES).sorted().toList();
        return durations.get(P95_INDEX);
    }

    private static Duration time(final Runnable request) {
        final long start = System.nanoTime();
        request.run();
        return Duration.ofNanos(System.nanoTime() - start);
    }
}
