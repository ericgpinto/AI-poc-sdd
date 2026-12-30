package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.ericpinto.financeapp.athlete.dto.AthleteRequest;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.service.AthleteService;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(AthleteController.class)
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteControllerCreateTest {
    private static final String PATH = "/api/athletes";
    private static final UUID ID = UUID.fromString("5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11");

    private final MockMvcTester mvc;

    @MockitoBean
    private AthleteService service;

    AthleteControllerCreateTest(final MockMvcTester mvc) {
        this.mvc = mvc;
    }

    @Test
    void givenValidBody_whenCreated_thenReturnsTheAthleteWith201() {
        final AthleteRequest request = new AthleteRequest("Ana Lima", Position.GOALKEEPER, null);
        final AthleteResponse response = new AthleteResponse(
                ID, "Ana Lima", Position.GOALKEEPER, null, LocalDate.parse("2026-03-15"));
        when(service.create(request)).thenReturn(response);
        assertThat(mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"  Ana Lima  \", \"position\": \"GOALKEEPER\"}"))
                .hasStatus(HttpStatus.CREATED)
                .bodyJson()
                .isStrictlyEqualTo("""
                        {"id": "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11", "name": "Ana Lima",
                         "position": "GOALKEEPER", "rating": null, "registeredOn": "2026-03-15"}
                        """);
    }

    @Test
    void givenMalformedJson_whenCreated_thenRefusesWithoutInternalDetails() {
        assertThat(mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON).content("{\"name\": "))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .isStrictlyEqualTo("""
                        {"type": "about:blank", "title": "Requisição malformada", "status": 400,
                         "detail": "Verifique os parâmetros e o corpo da requisição.",
                         "instance": "/api/athletes"}
                        """);
        verifyNoInteractions(service);
    }
}
