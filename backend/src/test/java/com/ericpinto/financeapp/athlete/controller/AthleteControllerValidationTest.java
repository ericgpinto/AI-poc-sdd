package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;

import com.ericpinto.financeapp.athlete.service.AthleteService;
import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(AthleteController.class)
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteControllerValidationTest {
    private static final String PATH = "/api/athletes";
    private static final String NAMED = "{\"name\": \"%s\", \"position\": \"PIVOT\"}";
    private static final String POSITIONED = "{\"name\": \"Ana Lima\", \"position\": %s}";
    private static final String LENGTH_MESSAGE = "Informe um nome com 2 a 100 caracteres.";
    private static final String REQUIRED_POSITION = "Escolha a posição do atleta.";
    private static final String UNKNOWN_POSITION = "Escolha uma das posições da lista.";
    private static final String EXPECTED = """
            {"type": "about:blank", "title": "Dados inválidos", "status": 400,
             "detail": "Corrija os campos indicados e tente novamente.", "instance": "/api/athletes",
             "errors": [{"field": "%s", "message": "%s"}]}
            """;

    private final MockMvcTester mvc;

    @MockitoBean
    private AthleteService service;

    AthleteControllerValidationTest(final MockMvcTester mvc) {
        this.mvc = mvc;
    }

    @ParameterizedTest
    @MethodSource("invalidNames")
    void givenInvalidName_whenCreated_thenRefusesTheNameField(final String body, final String message) {
        assertRefused(body, EXPECTED.formatted("name", message));
    }

    @ParameterizedTest
    @MethodSource("invalidPositions")
    void givenInvalidPosition_whenCreated_thenRefusesThePositionField(final String body, final String message) {
        assertRefused(body, EXPECTED.formatted("position", message));
    }

    private void assertRefused(final String body, final String expected) {
        assertThat(mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON).content(body))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .isStrictlyEqualTo(expected);
        verifyNoInteractions(service);
    }

    private static Stream<Arguments> invalidNames() {
        return Stream.of(
                Arguments.of("{\"position\": \"PIVOT\"}", "Informe o nome do atleta."),
                Arguments.of(NAMED.formatted(""), LENGTH_MESSAGE),
                Arguments.of(NAMED.formatted("   "), LENGTH_MESSAGE),
                Arguments.of(NAMED.formatted("A"), LENGTH_MESSAGE),
                Arguments.of(NAMED.formatted("A".repeat(101)), LENGTH_MESSAGE));
    }

    private static Stream<Arguments> invalidPositions() {
        return Stream.of(
                Arguments.of("{\"name\": \"Ana Lima\"}", REQUIRED_POSITION),
                Arguments.of(POSITIONED.formatted("null"), REQUIRED_POSITION),
                Arguments.of(POSITIONED.formatted("\"Lateral\""), UNKNOWN_POSITION),
                Arguments.of(POSITIONED.formatted("\"\""), UNKNOWN_POSITION),
                Arguments.of(POSITIONED.formatted("\"0\""), UNKNOWN_POSITION),
                Arguments.of(POSITIONED.formatted("0"), UNKNOWN_POSITION));
    }
}
