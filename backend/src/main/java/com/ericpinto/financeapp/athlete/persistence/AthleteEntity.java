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
    private static final int MAX_NAME_LENGTH = 100;
    private static final int MAX_POSITION_CODE_LENGTH = 20;

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = MAX_NAME_LENGTH)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = MAX_POSITION_CODE_LENGTH)
    private Position position;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    private AthleteEntity(final String name, final Position position, final Instant createdAt) {
        this.name = Objects.requireNonNull(name);
        this.position = Objects.requireNonNull(position);
        this.createdAt = Objects.requireNonNull(createdAt);
    }

    public static AthleteEntity register(final String name, final Position position, final Instant createdAt) {
        return new AthleteEntity(name, position, createdAt);
    }

    public void update(final String name, final Position position) {
        Objects.requireNonNull(name);
        Objects.requireNonNull(position);
        this.name = name;
        this.position = position;
    }
}
