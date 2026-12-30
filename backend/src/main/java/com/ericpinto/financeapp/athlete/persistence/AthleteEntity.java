package com.ericpinto.financeapp.athlete.persistence;

import com.ericpinto.financeapp.athlete.enums.Position;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "athlete")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AthleteEntity {
    public static final int MAX_NAME_LENGTH = 100;
    public static final int RATING_PRECISION = 3;
    public static final int RATING_SCALE = 1;
    private static final int MAX_POSITION_CODE_LENGTH = 20;

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = MAX_NAME_LENGTH)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = MAX_POSITION_CODE_LENGTH)
    private Position position;

    @Column(precision = RATING_PRECISION, scale = RATING_SCALE)
    private BigDecimal rating;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    private AthleteEntity(final AthleteProfile profile, final Instant createdAt) {
        apply(profile);
        this.createdAt = Objects.requireNonNull(createdAt);
    }

    public static AthleteEntity register(final AthleteProfile profile, final Instant createdAt) {
        return new AthleteEntity(profile, createdAt);
    }

    public void update(final AthleteProfile profile) {
        apply(profile);
    }

    private void apply(final AthleteProfile profile) {
        this.name = profile.name();
        this.position = profile.position();
        this.rating = profile.rating();
    }
}
