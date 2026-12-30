package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteListPerformanceTest {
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

    @ParameterizedTest
    @ValueSource(ints = {0, 500, 999})
    void givenTenThousandAthletes_whenPageIsListed_thenP95IsUnderOneSecond(final int page) {
        assertThat(AthletePerformance.p95(() -> assertPageIsListed(page))).isLessThan(AthletePerformance.LIMIT);
    }

    private void assertPageIsListed(final int page) {
        assertThat(mvc.get().uri("/api/athletes").param("page", String.valueOf(page)))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.page")
                .isEqualTo(page);
    }
}
