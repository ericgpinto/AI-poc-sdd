package com.ericpinto.financeapp.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.core.env.Environment;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestConstructor;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("prod")
@Import(TestcontainersConfiguration.class)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class ProductionLoggingTest {

    private final Environment environment;

    @Test
    void givenProdProfile_whenConfigured_thenConsoleLogsAreJson() {
        assertThat(environment.getProperty("logging.structured.format.console")).isEqualTo("ecs");
    }
}
