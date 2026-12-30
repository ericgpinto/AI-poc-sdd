package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.dto.AthletePageResponse;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.io.UnsupportedEncodingException;
import java.math.BigDecimal;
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
class AthleteApiRatingFlowTest {
    private static final String PATH = "/api/athletes";
    private static final String ID_PATH = PATH + "/{id}";
    private static final String BODY = "{\"name\": \"%s\", \"position\": \"PIVOT\", \"rating\": %s}";

    private final MockMvcTester mvc;
    private final JsonMapper jsonMapper;
    private final AthleteRepository repository;

    @BeforeEach
    void cleanTable() {
        repository.deleteAllInBatch();
    }

    @Test
    void givenRatedAthletes_whenTheRatingChanges_thenItIsListedWithoutChangingTheOrder()
            throws UnsupportedEncodingException {
        final AthleteResponse older = register("Ana Lima", "6");
        register("Bruna Reis", "null");
        assertListedRatings(null, new BigDecimal("6.0"));
        change(older, "7.5");
        assertListedRatings(null, new BigDecimal("7.5"));
        change(older, "null");
        assertListedRatings(null, null);
    }

    @Test
    void givenInvalidRating_whenSent_thenNothingIsCreatedOrChanged() throws UnsupportedEncodingException {
        final AthleteResponse existing = register("Ana Lima", "6");
        assertThat(mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON)
                        .content(BODY.formatted("Bruna Reis", "11")))
                .hasStatus(HttpStatus.BAD_REQUEST);
        assertThat(mvc.put().uri(ID_PATH, existing.id()).contentType(MediaType.APPLICATION_JSON)
                        .content(BODY.formatted("Carla Dias", "4.85")))
                .hasStatus(HttpStatus.BAD_REQUEST);
        assertThat(repository.findAll())
                .singleElement()
                .extracting(AthleteEntity::getName, AthleteEntity::getRating)
                .containsExactly("Ana Lima", new BigDecimal("6.0"));
    }

    private AthleteResponse register(final String name, final String rating) throws UnsupportedEncodingException {
        final MvcTestResult result = mvc.post().uri(PATH).contentType(MediaType.APPLICATION_JSON)
                .content(BODY.formatted(name, rating))
                .exchange();
        assertThat(result).hasStatus(HttpStatus.CREATED);
        return read(result, AthleteResponse.class);
    }

    private void change(final AthleteResponse athlete, final String rating) {
        assertThat(mvc.put().uri(ID_PATH, athlete.id()).contentType(MediaType.APPLICATION_JSON)
                        .content(BODY.formatted(athlete.name(), rating)))
                .hasStatusOk();
    }

    private void assertListedRatings(final BigDecimal newest, final BigDecimal oldest)
            throws UnsupportedEncodingException {
        final AthletePageResponse page = read(mvc.get().uri(PATH).exchange(), AthletePageResponse.class);
        assertThat(page.content())
                .extracting(AthleteResponse::name, AthleteResponse::rating)
                .containsExactly(
                        tuple("Bruna Reis", newest),
                        tuple("Ana Lima", oldest));
    }

    private <T> T read(final MvcTestResult result, final Class<T> type) throws UnsupportedEncodingException {
        return jsonMapper.readValue(result.getResponse().getContentAsString(), type);
    }
}
