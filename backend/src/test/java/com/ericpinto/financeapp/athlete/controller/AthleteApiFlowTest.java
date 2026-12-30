package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.dto.AthletePageResponse;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import com.ericpinto.financeapp.athlete.persistence.AthleteProfile;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.io.UnsupportedEncodingException;
import java.time.Instant;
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
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteApiFlowTest {
    private static final String PATH = "/api/athletes";

    private final MockMvcTester mvc;
    private final JsonMapper jsonMapper;
    private final AthleteRepository repository;

    @BeforeEach
    void cleanTable() {
        repository.deleteAllInBatch();
    }

    @Test
    void givenPaddedAndHomonymousNames_whenRegistered_thenListedTrimmedWithTheNewestFirst()
            throws UnsupportedEncodingException {
        final AthleteResponse first = register("{\"name\": \"  Ana Lima  \", \"position\": \"PIVOT\"}");
        final AthleteResponse second = register("{\"name\": \"Ana Lima\", \"position\": \"WINGER\"}");
        final AthletePageResponse page = read(mvc.get().uri(PATH).exchange(), AthletePageResponse.class);
        assertThat(page.content()).containsExactly(second, first);
        assertThat(page.content()).extracting(AthleteResponse::name).containsOnly("Ana Lima");
    }

    @Test
    void givenInvalidRequests_whenSent_thenNothingIsCreatedOrChanged() {
        final AthleteEntity athlete = repository.saveAndFlush(
                AthleteEntity.register(
                        new AthleteProfile("Ana Lima", Position.PIVOT, null), Instant.parse("2026-01-15T12:00:00Z")));
        assertThat(mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \" \", \"position\": \"PIVOT\"}"))
                .hasStatus(HttpStatus.BAD_REQUEST);
        assertThat(mvc.put().uri(PATH + "/{id}", athlete.getId()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Bruna Reis\", \"position\": \"Lateral\"}"))
                .hasStatus(HttpStatus.BAD_REQUEST);
        assertThat(repository.findAll())
                .singleElement()
                .extracting(AthleteEntity::getName, AthleteEntity::getPosition)
                .containsExactly("Ana Lima", Position.PIVOT);
    }

    private AthleteResponse register(final String body) throws UnsupportedEncodingException {
        final MvcTestResult result =
                mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON).content(body).exchange();
        assertThat(result).hasStatus(HttpStatus.CREATED);
        return read(result, AthleteResponse.class);
    }

    private <T> T read(final MvcTestResult result, final Class<T> type) throws UnsupportedEncodingException {
        return jsonMapper.readValue(result.getResponse().getContentAsString(), type);
    }
}
