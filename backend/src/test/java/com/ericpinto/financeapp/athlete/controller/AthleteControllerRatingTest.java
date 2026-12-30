package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.ericpinto.financeapp.athlete.dto.AthleteRequest;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.service.AthleteService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(AthleteController.class)
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteControllerRatingTest {
    private static final String PATH = "/api/athletes";
    private static final UUID ID = UUID.fromString("5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11");

    private final MockMvcTester mvc;

    @MockitoBean
    private AthleteService service;

    AthleteControllerRatingTest(final MockMvcTester mvc) {
        this.mvc = mvc;
    }

    @ParameterizedTest
    @CsvSource(delimiter = ';', nullValues = "none", value = {
        ", \"rating\": 8.5; 8.5; 8.5",
        ", \"rating\": null; none; null",
        "''; none; null"
    })
    void givenBodyWithOrWithoutRating_whenCreated_thenReturnsTheRating(
            final String property, final BigDecimal rating, final String json) {
        final AthleteRequest request = new AthleteRequest("Ana Lima", Position.GOALKEEPER, rating);
        when(service.create(request)).thenReturn(new AthleteResponse(
                ID, "Ana Lima", Position.GOALKEEPER, rating, LocalDate.parse("2026-03-15")));
        assertThat(mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Ana Lima\", \"position\": \"GOALKEEPER\"%s}".formatted(property)))
                .hasStatus(HttpStatus.CREATED)
                .bodyJson()
                .isStrictlyEqualTo("""
                        {"id": "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11", "name": "Ana Lima",
                         "position": "GOALKEEPER", "rating": %s, "registeredOn": "2026-03-15"}
                        """.formatted(json));
    }

    @Test
    void givenEmptyNameAndRatingOutOfRange_whenCreated_thenBothFieldsAreRefused() {
        assertThat(mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"\", \"position\": \"PIVOT\", \"rating\": 11}"))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .extractingPath("$.errors[*].field")
                .asArray()
                .containsExactly("name", "rating");
        verifyNoInteractions(service);
    }
}
