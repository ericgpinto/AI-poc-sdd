package com.ericpinto.financeapp.athlete.dto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import com.ericpinto.financeapp.athlete.enums.Position;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.util.stream.Stream;
import org.junit.jupiter.api.AutoClose;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;

class AthleteRequestTest {
    private static final String REQUIRED = "Informe o nome do atleta.";
    private static final String LENGTH = "Informe um nome com 2 a 100 caracteres.";
    private static final String CHARACTERS = "Informe um nome sem caracteres inválidos.";

    @AutoClose
    private final ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
    private final Validator validator = factory.getValidator();

    @Test
    void givenNameWithOuterSpaces_whenCreated_thenTheyAreRemoved() {
        assertThat(requestNamed("  Ana Lima  ").name()).isEqualTo("Ana Lima");
    }

    @ParameterizedTest
    @ValueSource(strings = {"\u00a0", "\u2007", "\u202f", "\ufeff", "\u3000", "\t"})
    void givenOuterUnicodeSpaces_whenCreated_thenTheyAreRemoved(final String space) {
        assertThat(requestNamed(space + "Ana Lima" + space).name()).isEqualTo("Ana Lima");
        assertThat(requestNamed(space + space).name()).isEmpty();
    }

    @Test
    void givenNullName_whenCreated_thenItStaysNull() {
        assertThat(requestNamed(null).name()).isNull();
    }

    @ParameterizedTest
    @MethodSource("invalidNames")
    void givenInvalidName_whenValidated_thenReportsOneViolationOnName(final String name, final String message) {
        assertThat(validator.validate(requestNamed(name)))
                .extracting(violation -> violation.getPropertyPath().toString(), violation -> violation.getMessage())
                .containsExactly(tuple("name", message));
    }

    @ParameterizedTest
    @ValueSource(ints = {2, 100})
    void givenNameAtTheLimits_whenValidated_thenThereIsNoViolation(final int length) {
        assertThat(validator.validate(requestNamed("a".repeat(length)))).isEmpty();
    }

    @Test
    void givenNameWithSurrogatePairs_whenValidated_thenThereIsNoViolation() {
        assertThat(validator.validate(requestNamed("Ana \uD83D\uDE00"))).isEmpty();
    }

    @Test
    void givenMissingPosition_whenValidated_thenReportsOneViolationOnPosition() {
        assertThat(validator.validate(new AthleteRequest("Ana Lima", null, null)))
                .extracting(violation -> violation.getPropertyPath().toString(), violation -> violation.getMessage())
                .containsExactly(tuple("position", "Escolha a posição do atleta."));
    }

    private static Stream<Arguments> invalidNames() {
        return Stream.of(
                Arguments.of(null, REQUIRED),
                Arguments.of("", LENGTH),
                Arguments.of("     ", LENGTH),
                Arguments.of(" a ", LENGTH),
                Arguments.of("a".repeat(101), LENGTH),
                Arguments.of("Ana\0Lima", CHARACTERS),
                Arguments.of("Ana\uD800Lima", CHARACTERS),
                Arguments.of("Ana\uDC00Lima", CHARACTERS));
    }

    private static AthleteRequest requestNamed(final String name) {
        return new AthleteRequest(name, Position.GOALKEEPER, null);
    }
}
