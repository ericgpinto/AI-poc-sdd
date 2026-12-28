package com.ericpinto.financeapp.athlete.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AthleteRepository extends JpaRepository<AthleteEntity, UUID> {
}
