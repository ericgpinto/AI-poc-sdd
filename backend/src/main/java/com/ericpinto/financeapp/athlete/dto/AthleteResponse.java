package com.ericpinto.financeapp.athlete.dto;

import com.ericpinto.financeapp.athlete.enums.Position;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Schema(description = AthleteResponse.DESCRIPTION)
public record AthleteResponse(
        @Schema(description = AthleteResponse.ID_DESCRIPTION, example = AthleteResponse.ID_EXAMPLE)
        UUID id,
        @Schema(description = AthleteResponse.NAME_DESCRIPTION, example = AthleteResponse.NAME_EXAMPLE)
        String name,
        @Schema(description = AthleteResponse.POSITION_DESCRIPTION, example = AthleteResponse.POSITION_EXAMPLE)
        Position position,
        @Schema(types = {"number", "null"}, description = AthleteResponse.RATING_DESCRIPTION,
                example = AthleteResponse.RATING_EXAMPLE, requiredMode = Schema.RequiredMode.REQUIRED)
        BigDecimal rating,
        @Schema(description = AthleteResponse.DATE_DESCRIPTION, example = AthleteResponse.DATE_EXAMPLE)
        LocalDate registeredOn) {
    static final String DESCRIPTION = "Atleta cadastrado";
    static final String ID_DESCRIPTION = "Identificador do atleta";
    static final String ID_EXAMPLE = "5b0c6f7e-2a4d-4d0e-9f38-1c2a7d9e4b11";
    static final String NAME_DESCRIPTION = "Nome do atleta";
    static final String NAME_EXAMPLE = "Ana Lima";
    static final String POSITION_DESCRIPTION = "Posição do atleta";
    static final String POSITION_EXAMPLE = "GOALKEEPER";
    static final String RATING_DESCRIPTION = "Nota com uma casa decimal; nula quando não há nota";
    static final String RATING_EXAMPLE = "8.5";
    static final String DATE_DESCRIPTION = "Dia do cadastro no fuso de Brasília";
    static final String DATE_EXAMPLE = "2026-03-15";
}
