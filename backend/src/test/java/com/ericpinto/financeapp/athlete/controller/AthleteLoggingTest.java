package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.athlete.service.AthleteService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(controllers = AthleteController.class,
        properties = {"logging.level.com.ericpinto.financeapp=debug", "spring.application.name=logging-test"})
@ExtendWith(OutputCaptureExtension.class)
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteLoggingTest {
    private static final String REFUSED_BODY = "{\"name\": \"Q\", \"position\": \"PIVOT\"}";

    private final MockMvcTester mvc;

    @MockitoBean
    private AthleteService service;

    AthleteLoggingTest(final MockMvcTester mvc) {
        this.mvc = mvc;
    }

    @Test
    void givenARefusedRequest_whenLogged_thenTheKeyValueFieldsArePrinted(final CapturedOutput output) {
        refuseARequest();
        assertThat(output).contains("fields=\"[name]\"");
    }

    @Test
    void givenARequest_whenLogged_thenTheLineCarriesACorrelationId(final CapturedOutput output) {
        refuseARequest();
        assertThat(output).containsPattern("\\[[0-9a-f-]{36}] .*Request refused by validation");
    }

    private void refuseARequest() {
        assertThat(mvc.post().uri("/api/athletes").contentType(MediaType.APPLICATION_JSON).content(REFUSED_BODY))
                .hasStatus4xxClientError();
    }
}
