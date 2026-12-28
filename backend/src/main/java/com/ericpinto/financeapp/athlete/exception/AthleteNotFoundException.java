package com.ericpinto.financeapp.athlete.exception;

import java.util.UUID;

public class AthleteNotFoundException extends RuntimeException {
    private static final String MESSAGE = "Athlete %s was not found";

    public AthleteNotFoundException(final UUID id) {
        super(MESSAGE.formatted(id));
    }
}
