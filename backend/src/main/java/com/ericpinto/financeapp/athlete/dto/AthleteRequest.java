package com.ericpinto.financeapp.athlete.dto;

import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Objects;

@Schema(description = AthleteRequest.DESCRIPTION)
public record AthleteRequest(
        @Schema(description = AthleteRequest.NAME_DESCRIPTION, example = AthleteRequest.NAME_EXAMPLE)
        @NotNull(message = AthleteRequest.NAME_REQUIRED_MESSAGE)
        @Size(min = AthleteRequest.MIN_NAME_LENGTH, max = AthleteEntity.MAX_NAME_LENGTH,
                message = AthleteRequest.NAME_LENGTH_MESSAGE)
        @Pattern(regexp = AthleteRequest.STORABLE_TEXT, message = AthleteRequest.NAME_CHARACTERS_MESSAGE)
        String name,
        @Schema(description = AthleteRequest.POSITION_DESCRIPTION, example = AthleteRequest.POSITION_EXAMPLE)
        @NotNull(message = AthleteRequest.POSITION_REQUIRED_MESSAGE)
        Position position) {
    static final String DESCRIPTION = "Dados de cadastro ou alteração de um atleta";
    static final String NAME_DESCRIPTION = "Nome do atleta, sem contar os espaços das extremidades";
    static final String NAME_EXAMPLE = "Ana Lima";
    static final String POSITION_DESCRIPTION = "Posição do atleta";
    static final String POSITION_EXAMPLE = "GOALKEEPER";
    static final int MIN_NAME_LENGTH = 2;
    static final String NAME_REQUIRED_MESSAGE = "Informe o nome do atleta.";
    static final String NAME_LENGTH_MESSAGE = "Informe um nome com 2 a 100 caracteres.";
    static final String NAME_CHARACTERS_MESSAGE = "Informe um nome sem caracteres inválidos.";
    // Matches text without the NUL character and without unpaired surrogates, which the database cannot store
    static final String STORABLE_TEXT = "[^\\x00\\p{Cs}]*";
    static final String POSITION_REQUIRED_MESSAGE = "Escolha a posição do atleta.";

    public AthleteRequest {
        name = Objects.isNull(name) ? null : EdgeSpaces.strip(name);
    }
}
