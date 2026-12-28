package com.ericpinto.financeapp.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.Test;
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
class ApiDocumentationTest {
    private static final String API_DOCS_PATH = "/v3/api-docs";
    private static final String SWAGGER_UI_PATH = "/swagger-ui.html";

    private final MockMvcTester mvc;

    @Test
    void givenDefaultProfile_whenApiDocsRequested_thenDescribesTheApi() {
        assertThat(mvc.get().uri(API_DOCS_PATH))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.info")
                .asMap()
                .containsEntry("title", OpenApiConfig.TITLE)
                .containsEntry("version", OpenApiConfig.VERSION)
                .containsEntry("description", OpenApiConfig.DESCRIPTION);
    }

    @Test
    void givenDefaultProfile_whenSwaggerUiRequested_thenRedirectsToTheUi() {
        assertThat(mvc.get().uri(SWAGGER_UI_PATH)).hasStatus3xxRedirection();
    }
}
