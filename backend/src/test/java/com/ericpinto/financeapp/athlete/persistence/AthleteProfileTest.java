package com.ericpinto.financeapp.athlete.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.ericpinto.financeapp.athlete.enums.Position;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class AthleteProfileTest {
    @ParameterizedTest
    @CsvSource({"7, 7.0", "1E+1, 10.0", "0, 0.0", "4.8, 4.8"})
    void givenRating_whenTheProfileIsCreated_thenItHasOneDecimalPlace(
            final BigDecimal rating, final String expected) {
        assertThat(profileRated(rating).rating()).isEqualTo(new BigDecimal(expected));
    }

    @Test
    void givenNoRating_whenTheProfileIsCreated_thenItStaysWithoutRating() {
        assertThat(profileRated(null).rating()).isNull();
    }

    @Test
    void givenRatingWithTwoDecimalPlaces_whenTheProfileIsCreated_thenItIsNotRounded() {
        assertThatThrownBy(() -> profileRated(new BigDecimal("7.55")))
                .isInstanceOf(ArithmeticException.class);
    }

    private static AthleteProfile profileRated(final BigDecimal rating) {
        return new AthleteProfile("Ana Lima", Position.GOALKEEPER, rating);
    }
}
