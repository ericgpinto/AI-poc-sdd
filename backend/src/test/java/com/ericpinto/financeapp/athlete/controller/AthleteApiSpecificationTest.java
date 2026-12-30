package com.ericpinto.financeapp.athlete.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.jayway.jsonpath.JsonPath;
import java.io.UnsupportedEncodingException;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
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
class AthleteApiSpecificationTest {
    private static final String API_DOCS_PATH = "/v3/api-docs";
    // Captures the schema name of every local reference, such as "#/components/schemas/InvalidField"
    private static final Pattern SCHEMA_REFERENCE = Pattern.compile("#/components/schemas/(\\w+)");

    private final MockMvcTester mvc;

    @ParameterizedTest
    @CsvSource(delimiter = ';', value = {
        "$.paths['/api/athletes'].get.responses; 200,400,503",
        "$.paths['/api/athletes'].post.responses; 201,400,503",
        "$.paths['/api/athletes/{id}'].put.responses; 200,400,404,503",
        "$.paths['/api/athletes/{id}'].delete.responses; 204,400,404,503"
    })
    void givenTheApi_whenDocumented_thenEachOperationListsItsStatuses(
            final String responses, final String statuses) {
        assertThat(mvc.get().uri(API_DOCS_PATH))
                .bodyJson()
                .extractingPath(responses)
                .asMap()
                .containsOnlyKeys(statuses.split(","));
    }

    @Test
    void givenTheApi_whenDocumented_thenDescribesResponseRecordsAndNoEntity() {
        assertThat(mvc.get().uri(API_DOCS_PATH))
                .bodyJson()
                .extractingPath("$.components.schemas")
                .asMap()
                .containsKeys("AthleteResponse", "AthletePageResponse", "ProblemDetail", "InvalidField")
                .doesNotContainKey("AthleteEntity");
    }

    @ParameterizedTest
    @CsvSource(delimiter = ';', value = {
        "allOf[0]['$ref']; ProblemDetail",
        "allOf[1].properties.errors.items['$ref']; InvalidField"
    })
    void givenTheApi_whenDocumented_thenBadRequestIsAProblemWithFieldErrors(
            final String path, final String schema) {
        assertThat(mvc.get().uri(API_DOCS_PATH))
                .bodyJson()
                .extractingPath("$.components.schemas.InvalidRequestProblem." + path)
                .isEqualTo("#/components/schemas/" + schema);
    }

    @Test
    void givenTheApi_whenDocumented_thenTheInvalidFieldListsItsClosedSet() {
        assertThat(mvc.get().uri(API_DOCS_PATH))
                .bodyJson()
                .extractingPath("$.components.schemas.InvalidField.properties.field.enum")
                .asArray()
                .containsExactly("name", "position", "rating");
    }

    @Test
    void givenTheApi_whenDocumented_thenEveryReferenceResolves() throws UnsupportedEncodingException {
        final String specification =
                mvc.get().uri(API_DOCS_PATH).exchange().getResponse().getContentAsString();
        final Set<String> declared = JsonPath.<Map<String, Object>>read(specification, "$.components.schemas")
                .keySet();
        assertThat(SCHEMA_REFERENCE.matcher(specification).results().map(match -> match.group(1)))
                .isNotEmpty()
                .allSatisfy(referenced -> assertThat(declared).contains(referenced));
    }
}
