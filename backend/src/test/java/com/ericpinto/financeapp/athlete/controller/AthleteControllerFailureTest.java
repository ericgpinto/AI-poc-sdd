package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.ericpinto.financeapp.athlete.service.AthleteService;
import java.sql.SQLException;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.core.env.Environment;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.orm.jpa.JpaSystemException;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.transaction.TransactionSystemException;

@WebMvcTest(controllers = AthleteController.class, properties = "logging.level.com.ericpinto.financeapp=debug")
@ExtendWith(OutputCaptureExtension.class)
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteControllerFailureTest {
    private static final String PATH = "/api/athletes";

    private final MockMvcTester mvc;
    private final Environment environment;

    @MockitoBean
    private AthleteService service;

    AthleteControllerFailureTest(final MockMvcTester mvc, final Environment environment) {
        this.mvc = mvc;
        this.environment = environment;
    }

    @ParameterizedTest
    @MethodSource("databaseFailures")
    void givenUnreachableDatabase_whenListed_thenReturns503(
            final RuntimeException failure, final CapturedOutput output) {
        when(service.list(0)).thenThrow(failure);
        assertThat(mvc.get().uri(PATH))
                .hasStatus(HttpStatus.SERVICE_UNAVAILABLE)
                .bodyJson()
                .isLenientlyEqualTo("{\"title\": \"Serviço indisponível\", \"status\": 503}");
        assertThat(output).contains("ERROR", "Database unavailable");
    }

    @Test
    void givenRefusedName_whenLogged_thenOnlyTheFieldNameAppears(final CapturedOutput output) {
        assertThat(mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Q\", \"position\": \"PIVOT\"}"))
                .hasStatus(HttpStatus.BAD_REQUEST);
        assertThat(output).contains("Request refused by validation").doesNotContain("rejected value");
    }

    @Test
    void givenApplicationConfiguration_whenDevToolsIsActive_thenResolvedExceptionsStayUnlogged() {
        assertThat(environment.getProperty("spring.mvc.log-resolved-exception")).isEqualTo("false");
    }

    @Test
    void givenUnrelatedPersistenceError_whenListed_thenItIsNotReportedAsUnavailability() {
        final JpaSystemException failure = new JpaSystemException(new IllegalStateException("mapping"));
        when(service.list(0)).thenThrow(failure);
        assertThat(mvc.get().uri(PATH)).hasFailed().failure().hasCause(failure);
    }

    @Test
    void givenApplicationConfiguration_whenNoConnectionIsFree_thenFailsBeforeTheClientGivesUp() {
        assertThat(environment.getProperty("spring.datasource.hikari.connection-timeout")).isEqualTo("5000");
    }

    private static Stream<RuntimeException> databaseFailures() {
        return Stream.of(
                new CannotCreateTransactionException("no connection"),
                new DataAccessResourceFailureException("connection lost"),
                new TransactionSystemException("could not commit", new SQLException("closed")));
    }
}
