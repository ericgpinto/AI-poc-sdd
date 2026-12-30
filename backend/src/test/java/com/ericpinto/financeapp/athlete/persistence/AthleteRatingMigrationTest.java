package com.ericpinto.financeapp.athlete.persistence;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import lombok.RequiredArgsConstructor;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationVersion;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestConstructor;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@DataJpaTest
@Import(TestcontainersConfiguration.class)
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Transactional(propagation = Propagation.NOT_SUPPORTED)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteRatingMigrationTest {
    private static final String SCHEMA = "rating_migration";
    private static final String VERSION_BEFORE_RATING = "2";
    private static final String INSERT_ATHLETES = """
            INSERT INTO rating_migration.athlete (id, name, position, created_at)
            VALUES (gen_random_uuid(), 'Ana Lima', 'PIVOT', '2026-01-15T12:00:00Z'),
                   (gen_random_uuid(), 'Bruna Reis', 'WINGER', '2026-02-20T08:30:00Z')
            """;
    private static final String SELECT_EXISTING =
            "SELECT id, name, position, created_at FROM rating_migration.athlete ORDER BY created_at";
    private static final String SELECT_RATINGS = "SELECT rating FROM rating_migration.athlete";
    private static final String DROP_SCHEMA = "DROP SCHEMA IF EXISTS rating_migration CASCADE";

    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;

    @AfterEach
    void dropSchema() {
        jdbcTemplate.execute(DROP_SCHEMA);
    }

    @Test
    void givenAthletesFromBeforeTheRating_whenMigrated_thenTheyAreKeptWithoutRating() {
        migrateTo(MigrationVersion.fromVersion(VERSION_BEFORE_RATING));
        jdbcTemplate.update(INSERT_ATHLETES);
        final List<Map<String, Object>> before = jdbcTemplate.queryForList(SELECT_EXISTING);
        migrateTo(MigrationVersion.LATEST);
        assertThat(jdbcTemplate.queryForList(SELECT_EXISTING)).hasSize(2).isEqualTo(before);
        assertThat(jdbcTemplate.queryForList(SELECT_RATINGS, Object.class)).containsExactly(null, null);
    }

    private void migrateTo(final MigrationVersion version) {
        Flyway.configure()
                .dataSource(dataSource)
                .schemas(SCHEMA)
                .target(version)
                .load()
                .migrate();
    }
}
