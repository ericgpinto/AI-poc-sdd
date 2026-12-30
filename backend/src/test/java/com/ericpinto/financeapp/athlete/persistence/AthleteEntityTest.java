package com.ericpinto.financeapp.athlete.persistence;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.athlete.enums.Position;
import java.math.BigDecimal;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class AthleteEntityTest {
    private static final Instant REGISTRATION = Instant.parse("2026-01-15T12:00:00Z");

    @Test
    void givenRegisteredAthlete_whenUpdated_thenNamePositionAndRatingChangeButNotCreatedAt() {
        final AthleteEntity athlete = registeredWithRating("6.0");
        athlete.update(new AthleteProfile("Carlos A. Souza", Position.FORWARD, new BigDecimal("7.5")));
        assertThat(athlete.getName()).isEqualTo("Carlos A. Souza");
        assertThat(athlete.getPosition()).isEqualTo(Position.FORWARD);
        assertThat(athlete.getRating()).isEqualTo(new BigDecimal("7.5"));
        assertThat(athlete.getCreatedAt()).isEqualTo(REGISTRATION);
    }

    @Test
    void givenRatedAthlete_whenUpdatedWithoutRating_thenTheRatingIsRemoved() {
        final AthleteEntity athlete = registeredWithRating("6.0");
        athlete.update(new AthleteProfile("Carlos Souza", Position.MIDFIELDER, null));
        assertThat(athlete.getRating()).isNull();
    }

    private static AthleteEntity registeredWithRating(final String rating) {
        final AthleteProfile profile =
                new AthleteProfile("Carlos Souza", Position.MIDFIELDER, new BigDecimal(rating));
        return AthleteEntity.register(profile, REGISTRATION);
    }
}
