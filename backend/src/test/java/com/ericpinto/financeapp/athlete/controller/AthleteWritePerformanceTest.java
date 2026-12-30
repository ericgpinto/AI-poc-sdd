package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteWritePerformanceTest {
    private static final String PATH = "/api/athletes";
    private static final String BODY = "{\"name\": \"Ana Lima\", \"position\": \"PIVOT\", \"rating\": 8.5}";
    private static final String ANY_ID = "SELECT id FROM athlete LIMIT 1";

    private final MockMvcTester mvc;
    private final JdbcTemplate jdbcTemplate;
    private final AthleteRepository repository;

    @BeforeEach
    void seedTable() {
        AthletePerformance.seed(repository, jdbcTemplate);
    }

    @AfterEach
    void cleanTable() {
        repository.deleteAllInBatch();
    }

    @Test
    void givenTenThousandAthletes_whenOneIsRegistered_thenP95IsUnderOneSecond() {
        assertThat(AthletePerformance.p95(this::assertOneIsRegistered)).isLessThan(AthletePerformance.LIMIT);
    }

    @Test
    void givenTenThousandAthletes_whenOneIsChanged_thenP95IsUnderOneSecond() {
        final UUID id = jdbcTemplate.queryForObject(ANY_ID, UUID.class);
        assertThat(AthletePerformance.p95(() -> assertIsChanged(id))).isLessThan(AthletePerformance.LIMIT);
    }

    private void assertOneIsRegistered() {
        assertThat(mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON).content(BODY))
                .hasStatus(HttpStatus.CREATED);
    }

    private void assertIsChanged(final UUID id) {
        assertThat(mvc.put().uri(PATH + "/{id}", id).contentType(MediaType.APPLICATION_JSON).content(BODY))
                .hasStatusOk();
    }
}
