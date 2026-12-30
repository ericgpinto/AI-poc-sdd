package com.ericpinto.financeapp.athlete.dto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import com.ericpinto.financeapp.athlete.enums.Position;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.math.BigDecimal;
import java.util.Set;
import org.junit.jupiter.api.AutoClose;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class AthleteRequestRatingTest {
    @AutoClose
    private final ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
    private final Validator validator = factory.getValidator();

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"0", "0.0", "0.1", "7", "9.9", "10", "10.0"})
    void givenAcceptedRating_whenValidated_thenThereIsNoViolation(final BigDecimal rating) {
        assertThat(validate(rating)).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {"-0.1", "-1", "10.1", "11", "1e999999999"})
    void givenRatingOutOfRange_whenValidated_thenReportsTheRange(final BigDecimal rating) {
        assertOnlyViolation(rating, ValidRating.RANGE_MESSAGE);
    }

    @ParameterizedTest
    @ValueSource(strings = {"4.85", "7.50", "1e-999999999"})
    void givenTooManyDecimalPlaces_whenValidated_thenReportsTheDecimalPlaces(final BigDecimal rating) {
        assertOnlyViolation(rating, ValidRating.DECIMAL_PLACES_MESSAGE);
    }

    @ParameterizedTest
    @ValueSource(strings = {"10.05", "-0.05"})
    void givenBothRulesBroken_whenValidated_thenReportsOnlyTheRange(final BigDecimal rating) {
        assertOnlyViolation(rating, ValidRating.RANGE_MESSAGE);
    }

    private void assertOnlyViolation(final BigDecimal rating, final String message) {
        assertThat(validate(rating))
                .extracting(violation -> violation.getPropertyPath().toString(), ConstraintViolation::getMessage)
                .containsExactly(tuple("rating", message));
    }

    private Set<ConstraintViolation<AthleteRequest>> validate(final BigDecimal rating) {
        return validator.validate(new AthleteRequest("Ana Lima", Position.GOALKEEPER, rating));
    }
}
