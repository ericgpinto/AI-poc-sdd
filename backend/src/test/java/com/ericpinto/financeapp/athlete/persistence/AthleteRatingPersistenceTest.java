package com.ericpinto.financeapp.athlete.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.enums.Position;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestConstructor;

@DataJpaTest
@Import(TestcontainersConfiguration.class)
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteRatingPersistenceTest {
    private static final Instant REGISTRATION = Instant.parse("2026-01-15T12:00:00Z");
    private static final String INSERT_RATED_ATHLETE = """
            INSERT INTO athlete (id, name, position, created_at, rating)
            VALUES (gen_random_uuid(), 'Ana Lima', 'PIVOT', now(), ?)
            """;

    private final AthleteRepository repository;
    private final EntityManager entityManager;
    private final JdbcTemplate jdbcTemplate;

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"0.0", "0.1", "9.9", "10.0"})
    void givenRating_whenSavedAndReadAgain_thenTheValueIsExactlyTheSame(final BigDecimal rating) {
        final UUID id = save(rating);
        entityManager.clear();
        assertThat(repository.findById(id)).get().extracting(AthleteEntity::getRating).isEqualTo(rating);
    }

    @ParameterizedTest
    @ValueSource(strings = {"10.1", "-0.1"})
    void givenRatingOutOfRange_whenInsertedDirectly_thenTheSchemaRejectsIt(final BigDecimal rating) {
        assertThatThrownBy(() -> jdbcTemplate.update(INSERT_RATED_ATHLETE, rating))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("ck_athlete_rating");
    }

    private UUID save(final BigDecimal rating) {
        final AthleteProfile profile = new AthleteProfile("Ana Lima", Position.PIVOT, rating);
        return repository.saveAndFlush(AthleteEntity.register(profile, REGISTRATION)).getId();
    }
}
