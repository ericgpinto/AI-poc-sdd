package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;

import com.ericpinto.financeapp.athlete.dto.ValidRating;
import com.ericpinto.financeapp.athlete.service.AthleteService;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(AthleteController.class)
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteControllerRatingRefusalTest {
    private static final String PATH = "/api/athletes";
    private static final String ID_PATH = PATH + "/" + new UUID(0, 1);
    private static final String BODY = "{\"name\": \"Ana Lima\", \"position\": \"PIVOT\", \"rating\": %s}";

    private final MockMvcTester mvc;

    @MockitoBean
    private AthleteService service;

    AthleteControllerRatingRefusalTest(final MockMvcTester mvc) {
        this.mvc = mvc;
    }

    @ParameterizedTest
    @MethodSource("refusedRatings")
    void givenRefusedRating_whenWritten_thenOnlyTheRatingIsReported(
            final HttpMethod method, final String rating, final String message) {
        final String path = HttpMethod.POST.equals(method) ? PATH : ID_PATH;
        assertThat(mvc.method(method).uri(path).contentType(MediaType.APPLICATION_JSON)
                        .content(BODY.formatted(rating)))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .isLenientlyEqualTo("""
                        {"title": "Dados inválidos", "errors": [{"field": "rating", "message": "%s"}]}
                        """.formatted(message));
        verifyNoInteractions(service);
    }

    private static Stream<Arguments> refusedRatings() {
        return Stream.of(HttpMethod.POST, HttpMethod.PUT).flatMap(method -> Stream.of(
                        arguments(method, ValidRating.NOT_NUMERIC_MESSAGE,
                                List.of("\"8.5\"", "\"abc\"", "\"\"", "\" \"", "true", "{}", "[8.5]")),
                        arguments(method, ValidRating.RANGE_MESSAGE, List.of("-1", "10.1", "11", "10.05")),
                        arguments(method, ValidRating.DECIMAL_PLACES_MESSAGE, List.of("4.85", "7.50")))
                .flatMap(cases -> cases));
    }

    private static Stream<Arguments> arguments(
            final HttpMethod method, final String message, final List<String> ratings) {
        return ratings.stream().map(rating -> Arguments.of(method, rating, message));
    }
}
