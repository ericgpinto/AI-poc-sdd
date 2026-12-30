package com.ericpinto.financeapp.athlete.service;

import com.ericpinto.financeapp.athlete.dto.AthletePageResponse;
import com.ericpinto.financeapp.athlete.dto.AthleteRequest;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import com.ericpinto.financeapp.athlete.persistence.AthleteProfile;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;

@Component
public class AthleteMapper {
    private static final ZoneId REGISTRATION_ZONE = ZoneId.of("America/Sao_Paulo");

    public AthleteProfile toProfile(final AthleteRequest request) {
        return new AthleteProfile(request.name(), request.position(), request.rating());
    }

    public AthleteResponse toResponse(final AthleteEntity entity) {
        final LocalDate registeredOn = entity.getCreatedAt().atZone(REGISTRATION_ZONE).toLocalDate();
        return new AthleteResponse(
                entity.getId(), entity.getName(), entity.getPosition(), entity.getRating(), registeredOn);
    }

    public AthletePageResponse toPageResponse(final Page<AthleteEntity> page) {
        final List<AthleteResponse> content = page.getContent().stream().map(this::toResponse).toList();
        return new AthletePageResponse(
                content, page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
    }
}
