package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.ericpinto.financeapp.athlete.dto.AthleteRequest;
import com.ericpinto.financeapp.athlete.exception.AthleteNotFoundException;
import com.ericpinto.financeapp.athlete.service.AthleteService;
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
class AthleteControllerWriteTest {
    private static final String ITEM_PATH = "/api/athletes/{id}";
    private static final String BODY = "{\"name\": \"Ana Lima\", \"position\": \"PIVOT\"}";
    private static final UUID ID = UUID.fromString("3f9a0c1e-0000-4000-8000-000000000000");
    private static final String NOT_FOUND = """
            {"type": "about:blank", "title": "Atleta não encontrado", "status": 404,
             "detail": "O atleta solicitado não existe ou já foi excluído.",
             "instance": "/api/athletes/3f9a0c1e-0000-4000-8000-000000000000"}
            """;

    private final MockMvcTester mvc;

    @MockitoBean
    private AthleteService service;

    AthleteControllerWriteTest(final MockMvcTester mvc) {
        this.mvc = mvc;
    }

    @Test
    void givenUnknownId_whenUpdated_thenReturns404() {
        when(service.update(eq(ID), any(AthleteRequest.class))).thenThrow(new AthleteNotFoundException(ID));
        assertThat(mvc.put().uri(ITEM_PATH, ID).contentType(MediaType.APPLICATION_JSON).content(BODY))
                .hasStatus(HttpStatus.NOT_FOUND)
                .bodyJson()
                .isStrictlyEqualTo(NOT_FOUND);
    }

    @Test
    void givenUnknownId_whenDeleted_thenReturns404() {
        doThrow(new AthleteNotFoundException(ID)).when(service).delete(ID);
        assertThat(mvc.delete().uri(ITEM_PATH, ID))
                .hasStatus(HttpStatus.NOT_FOUND)
                .bodyJson()
                .isStrictlyEqualTo(NOT_FOUND);
    }

    @Test
    void givenIdThatIsNotUuid_whenUpdated_thenRefusesAsMalformed() {
        assertThat(mvc.put().uri(ITEM_PATH, "abc").contentType(MediaType.APPLICATION_JSON).content(BODY))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .extractingPath("$.title")
                .isEqualTo("Requisição malformada");
        verifyNoInteractions(service);
    }

    @Test
    void givenIdThatIsNotUuid_whenDeleted_thenRefusesAsMalformed() {
        assertThat(mvc.delete().uri(ITEM_PATH, "abc"))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .extractingPath("$.title")
                .isEqualTo("Requisição malformada");
        verifyNoInteractions(service);
    }

    @Test
    void givenExistingAthlete_whenDeleted_thenReturns204WithoutBody() {
        assertThat(mvc.delete().uri(ITEM_PATH, ID))
                .hasStatus(HttpStatus.NO_CONTENT)
                .body()
                .isEmpty();
        verify(service).delete(ID);
    }
}
