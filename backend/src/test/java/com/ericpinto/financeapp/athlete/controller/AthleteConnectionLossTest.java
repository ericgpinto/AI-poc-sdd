package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteConnectionLossTest {
    private static final String TERMINATE_OWN_CONNECTION = "SELECT pg_terminate_backend(pg_backend_pid())";

    private final MockMvcTester mvc;
    private final JdbcTemplate jdbcTemplate;

    @MockitoBean
    private AthleteRepository repository;

    AthleteConnectionLossTest(final MockMvcTester mvc, final JdbcTemplate jdbcTemplate) {
        this.mvc = mvc;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Test
    void givenConnectionLostDuringTheTransaction_whenListed_thenReturns503() {
        when(repository.findAll(any(Pageable.class))).then(invocation -> {
            jdbcTemplate.execute(TERMINATE_OWN_CONNECTION);
            return null;
        });
        assertThat(mvc.get().uri("/api/athletes"))
                .hasStatus(HttpStatus.SERVICE_UNAVAILABLE)
                .bodyJson()
                .extractingPath("$.title")
                .isEqualTo("Serviço indisponível");
    }
}
