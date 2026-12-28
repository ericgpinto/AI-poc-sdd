package com.ericpinto.financeapp.athlete.persistence;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.athlete.enums.Position;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class AthleteEntityTest {
    private static final Instant REGISTRATION = Instant.parse("2026-01-15T12:00:00Z");

    @Test
    void givenRegisteredAthlete_whenUpdated_thenOnlyNameAndPositionChange() {
        final AthleteEntity athlete = AthleteEntity.register("Carlos Souza", Position.MIDFIELDER, REGISTRATION);
        athlete.update("Carlos A. Souza", Position.FORWARD);
        assertThat(athlete.getName()).isEqualTo("Carlos A. Souza");
        assertThat(athlete.getPosition()).isEqualTo(Position.FORWARD);
        assertThat(athlete.getCreatedAt()).isEqualTo(REGISTRATION);
    }
}
