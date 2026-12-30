package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.mockingDetails;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import com.ericpinto.financeapp.athlete.persistence.AthleteProfile;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteConcurrentRemovalTest {
    private static final String ITEM_PATH = "/api/athletes/{id}";

    private final MockMvcTester mvc;
    private final JdbcTemplate jdbcTemplate;

    @MockitoSpyBean
    private AthleteRepository repository;

    AthleteConcurrentRemovalTest(final MockMvcTester mvc, final JdbcTemplate jdbcTemplate) {
        this.mvc = mvc;
        this.jdbcTemplate = jdbcTemplate;
    }

    @BeforeEach
    void cleanTable() {
        repository.deleteAllInBatch();
    }

    @Test
    void givenAthleteRemovedByAnotherRequest_whenDeleted_thenReturns404() {
        final UUID id = registerAthleteRemovedRightAfterBeingRead();
        assertThat(mvc.delete().uri(ITEM_PATH, id))
                .hasStatus(HttpStatus.NOT_FOUND)
                .bodyJson()
                .extractingPath("$.title")
                .isEqualTo("Atleta não encontrado");
    }

    @Test
    void givenAthleteRemovedByAnotherRequest_whenUpdated_thenReturns404() {
        final UUID id = registerAthleteRemovedRightAfterBeingRead();
        assertThat(mvc.put().uri(ITEM_PATH, id).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Bruna Reis\", \"position\": \"WINGER\"}"))
                .hasStatus(HttpStatus.NOT_FOUND)
                .bodyJson()
                .extractingPath("$.title")
                .isEqualTo("Atleta não encontrado");
    }

    private UUID registerAthleteRemovedRightAfterBeingRead() {
        final UUID id = repository.saveAndFlush(AthleteEntity.register(
                new AthleteProfile("Ana Lima", Position.PIVOT, null), Instant.parse("2026-01-15T12:00:00Z"))).getId();
        doAnswer(invocation -> {
            final Object found = mockingDetails(repository).getMockCreationSettings()
                    .getDefaultAnswer()
                    .answer(invocation);
            CompletableFuture.runAsync(() -> jdbcTemplate.update("DELETE FROM athlete WHERE id = ?", id)).join();
            return found;
        }).when(repository).findById(any());
        return id;
    }
}
