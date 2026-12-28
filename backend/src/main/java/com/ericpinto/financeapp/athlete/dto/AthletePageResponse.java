package com.ericpinto.financeapp.athlete.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = AthletePageResponse.DESCRIPTION)
public record AthletePageResponse(
        @Schema(description = AthletePageResponse.CONTENT_DESCRIPTION)
        List<AthleteResponse> content,
        @Schema(description = AthletePageResponse.PAGE_DESCRIPTION, example = AthletePageResponse.PAGE_EXAMPLE)
        int page,
        @Schema(description = AthletePageResponse.SIZE_DESCRIPTION, example = AthletePageResponse.SIZE_EXAMPLE)
        int size,
        @Schema(description = AthletePageResponse.TOTAL_DESCRIPTION, example = AthletePageResponse.TOTAL_EXAMPLE)
        long totalElements,
        @Schema(description = AthletePageResponse.PAGES_DESCRIPTION, example = AthletePageResponse.PAGES_EXAMPLE)
        int totalPages) {
    static final String DESCRIPTION = "Página da listagem de atletas";
    static final String CONTENT_DESCRIPTION = "Atletas da página, do cadastro mais recente para o mais antigo";
    static final String PAGE_DESCRIPTION = "Índice, a partir de 0, da página devolvida";
    static final String PAGE_EXAMPLE = "0";
    static final String SIZE_DESCRIPTION = "Quantidade máxima de atletas por página";
    static final String SIZE_EXAMPLE = "10";
    static final String TOTAL_DESCRIPTION = "Total de atletas cadastrados";
    static final String TOTAL_EXAMPLE = "23";
    static final String PAGES_DESCRIPTION = "Total de páginas";
    static final String PAGES_EXAMPLE = "3";
}
