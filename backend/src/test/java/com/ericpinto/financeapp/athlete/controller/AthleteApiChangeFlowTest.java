package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import com.ericpinto.financeapp.athlete.persistence.AthleteProfile;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.time.Instant;
import java.util.List;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteApiChangeFlowTest {
    private static final String PATH = "/api/athletes";
    private static final String ITEM_PATH = "/api/athletes/{id}";
    private static final Instant FIRST_REGISTRATION = Instant.parse("2026-01-15T12:00:00Z");

    private final MockMvcTester mvc;
    private final AthleteRepository repository;

    @BeforeEach
    void cleanTable() {
        repository.deleteAllInBatch();
    }

    @Test
    void givenRegistrationDateInTheBody_whenUpdated_thenDateAndOrderArePreserved() {
        final List<AthleteEntity> saved = registerAthletes(3);
        assertThat(mvc.put().uri(ITEM_PATH, saved.get(1).getId()).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Carlos Souza", "position": "FORWARD", "registeredOn": "2000-01-01"}
                                """))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.registeredOn")
                .isEqualTo("2026-01-15");
        assertThat(mvc.get().uri(PATH))
                .bodyJson()
                .extractingPath("$.content[*].name")
                .asArray()
                .containsExactly("Athlete 2", "Carlos Souza", "Athlete 0");
    }

    @Test
    void givenOnlyAthleteOfTheSecondPage_whenDeleted_thenTheFirstPageIsReturned() {
        final AthleteEntity oldest = registerAthletes(11).getFirst();
        assertThat(mvc.delete().uri(ITEM_PATH, oldest.getId())).hasStatus(HttpStatus.NO_CONTENT);
        assertThat(mvc.get().uri(PATH).param("page", "1"))
                .hasStatusOk()
                .bodyJson()
                .isLenientlyEqualTo("{\"page\": 0, \"totalElements\": 10, \"totalPages\": 1}");
    }

    private List<AthleteEntity> registerAthletes(final int total) {
        return repository.saveAllAndFlush(IntStream.range(0, total)
                .mapToObj(index -> AthleteEntity.register(
                        new AthleteProfile("Athlete %d".formatted(index), Position.PIVOT, null),
                        FIRST_REGISTRATION.plusSeconds(index)))
                .toList());
    }
}
