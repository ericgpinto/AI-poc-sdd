package com.ericpinto.financeapp;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ModularityTest {

    @Test
    void givenApplicationModules_whenVerified_thenBoundariesAreRespected() {
        ApplicationModules.of(BackendApplication.class).verify();
    }
}
