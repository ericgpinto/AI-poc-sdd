package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestConstructor;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteRatingSpecificationTest {
    private static final String API_DOCS_PATH = "/v3/api-docs";
    private static final String RATING_PATH = "$.components.schemas.%s.properties.rating.%s";

    private final MockMvcTester mvc;

    @ParameterizedTest
    @ValueSource(strings = {"AthleteRequest", "AthleteResponse"})
    void givenTheApi_whenDocumented_thenTheRatingIsANullableNumber(final String schema) {
        assertThat(mvc.get().uri(API_DOCS_PATH))
                .bodyJson()
                .extractingPath(RATING_PATH.formatted(schema, "type"))
                .asArray()
                .containsExactlyInAnyOrder("number", "null");
    }

    @ParameterizedTest
    @CsvSource({"minimum, 0", "maximum, 10", "multipleOf, 0.1"})
    void givenTheApi_whenDocumented_thenTheRequestedRatingHasItsLimits(final String limit, final double expected) {
        assertThat(mvc.get().uri(API_DOCS_PATH))
                .bodyJson()
                .extractingPath(RATING_PATH.formatted("AthleteRequest", limit))
                .asNumber()
                .satisfies(value -> assertThat(value.doubleValue()).isEqualTo(expected));
    }

    @Test
    void givenTheApi_whenDocumented_thenTheUpdateMentionsTheRating() {
        assertThat(mvc.get().uri(API_DOCS_PATH))
                .bodyJson()
                .extractingPath("$.paths['/api/athletes/{id}'].put.summary")
                .isEqualTo("Altera o nome, a posição e a nota de um atleta");
    }
}
