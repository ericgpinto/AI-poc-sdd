package com.ericpinto.financeapp.athlete.dto;

import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.Objects;
import tools.jackson.databind.annotation.JsonDeserialize;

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
        Position position,
        @Schema(types = {"number", "null"}, description = AthleteRequest.RATING_DESCRIPTION,
                example = AthleteRequest.RATING_EXAMPLE, minimum = AthleteRequest.MIN_RATING,
                maximum = AthleteRequest.MAX_RATING, multipleOf = AthleteRequest.RATING_STEP)
        @ValidRating
        @JsonDeserialize(using = RatingDeserializer.class)
        BigDecimal rating) {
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
    static final String RATING_DESCRIPTION =
            "Nota de 0 a 10, com no máximo uma casa decimal; ausente ou nula significa sem nota";
    static final String RATING_EXAMPLE = "8.5";
    static final String MIN_RATING = "0";
    static final String MAX_RATING = "10";
    static final double RATING_STEP = 0.1;

    public AthleteRequest {
        name = Objects.isNull(name) ? null : EdgeSpaces.strip(name);
    }
}
