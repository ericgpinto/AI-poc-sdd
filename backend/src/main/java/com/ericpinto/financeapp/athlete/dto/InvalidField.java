package com.ericpinto.financeapp.athlete.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = InvalidField.DESCRIPTION)
public record InvalidField(
        @Schema(description = InvalidField.FIELD_DESCRIPTION, example = InvalidField.FIELD_EXAMPLE,
                allowableValues = {"name", "position"})
        String field,
        @Schema(description = InvalidField.MESSAGE_DESCRIPTION, example = InvalidField.MESSAGE_EXAMPLE)
        String message) {
    static final String DESCRIPTION = "Campo recusado pela validação";
    static final String FIELD_DESCRIPTION = "Campo do corpo com problema";
    static final String FIELD_EXAMPLE = "name";
    static final String MESSAGE_DESCRIPTION = "Mensagem exibível junto ao campo";
    static final String MESSAGE_EXAMPLE = "Informe o nome do atleta.";
}
