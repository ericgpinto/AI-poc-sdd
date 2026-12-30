package com.ericpinto.financeapp.athlete.enums;

import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Locale;

public enum AthleteField {
    NAME,
    POSITION,
    RATING;

    public static AthleteField fromProperty(final String property) {
        return valueOf(property.toUpperCase(Locale.ROOT));
    }

    @JsonValue
    public String property() {
        return name().toLowerCase(Locale.ROOT);
    }
}
