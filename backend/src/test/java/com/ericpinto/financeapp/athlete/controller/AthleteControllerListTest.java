package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.ericpinto.financeapp.athlete.dto.AthletePageResponse;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.service.AthleteService;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(AthleteController.class)
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteControllerListTest {
    private static final String PATH = "/api/athletes";
    private static final UUID ID = UUID.fromString("5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11");
    private static final String EXPECTED_PAGE = """
            {"content": [{"id": "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11", "name": "Ana Lima",
                          "position": "GOALKEEPER", "rating": null, "registeredOn": "2026-03-15"}],
             "page": 0, "size": 10, "totalElements": 1, "totalPages": 1}
            """;

    private final MockMvcTester mvc;

    @MockitoBean
    private AthleteService service;

    AthleteControllerListTest(final MockMvcTester mvc) {
        this.mvc = mvc;
    }

    @Test
    void givenAthletes_whenListed_thenReturnsThePageContract() {
        final AthleteResponse athlete =
                new AthleteResponse(ID, "Ana Lima", Position.GOALKEEPER, null, LocalDate.parse("2026-03-15"));
        when(service.list(0)).thenReturn(new AthletePageResponse(List.of(athlete), 0, 10, 1, 1));
        assertThat(mvc.get().uri(PATH))
                .hasStatusOk()
                .bodyJson()
                .isStrictlyEqualTo(EXPECTED_PAGE);
    }

    @ParameterizedTest
    @ValueSource(strings = {"-1", "abc", "99999999999"})
    void givenInvalidPage_whenListed_thenRefusesAsMalformed(final String page) {
        assertThat(mvc.get().uri(PATH).param("page", page))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .isLenientlyEqualTo("""
                        {"type": "about:blank", "title": "Requisição malformada", "status": 400,
                         "detail": "Verifique os parâmetros e o corpo da requisição.",
                         "instance": "/api/athletes"}
                        """);
        verifyNoInteractions(service);
    }
}
