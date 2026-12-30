package com.ericpinto.financeapp.athlete.persistence;

import com.ericpinto.financeapp.athlete.enums.Position;
import java.math.BigDecimal;
import java.util.Objects;

public record AthleteProfile(String name, Position position, BigDecimal rating) {
    public AthleteProfile {
        Objects.requireNonNull(name);
        Objects.requireNonNull(position);
        rating = Objects.isNull(rating) ? null : rating.setScale(AthleteEntity.RATING_SCALE);
    }
}
