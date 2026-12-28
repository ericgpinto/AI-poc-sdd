package com.ericpinto.financeapp.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class OpenApiConfig {
    static final String TITLE = "SDD Finance App API";
    static final String VERSION = "0.0.1";
    static final String DESCRIPTION = "API REST da aplicação SDD Finance App";

    @Bean
    public OpenAPI apiDefinition() {
        final Info info = new Info()
                .title(TITLE)
                .version(VERSION)
                .description(DESCRIPTION);
        return new OpenAPI().info(info);
    }
}
