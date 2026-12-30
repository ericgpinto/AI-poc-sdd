package com.ericpinto.financeapp.athlete.controller;

import com.ericpinto.financeapp.athlete.dto.InvalidField;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;

final class AthleteApiDocs {
    static final String TAG = "Atletas";
    static final String TAG_DESCRIPTION = "Cadastro de atletas";
    static final String LIST_SUMMARY = "Lista uma página de atletas, do cadastro mais recente para o mais antigo";
    static final String CREATE_SUMMARY = "Cadastra um atleta";
    static final String UPDATE_SUMMARY = "Altera o nome, a posição e a nota de um atleta";
    static final String DELETE_SUMMARY = "Exclui um atleta permanentemente";
    static final String PAGE_PARAMETER = "Índice da página, a partir de 0";
    static final String ID_PARAMETER = "Identificador do atleta";
    static final String OK = "200";
    static final String CREATED = "201";
    static final String NO_CONTENT = "204";
    static final String LISTED = "Página de atletas; além da última, devolve a última";
    static final String REGISTERED = "Atleta cadastrado";
    static final String UPDATED = "Atleta alterado";
    static final String DELETED = "Atleta excluído";
    private static final String BAD_REQUEST_DESCRIPTION = "Dados inválidos ou requisição malformada";
    private static final String NOT_FOUND_DESCRIPTION = "Atleta não encontrado";
    private static final String UNAVAILABLE_DESCRIPTION = "Serviço indisponível";
    private static final String INVALID_REQUEST_DESCRIPTION =
            "Problema de uma requisição recusada; errors só aparece quando há campos inválidos";

    private AthleteApiDocs() {
    }

    @Schema(description = INVALID_REQUEST_DESCRIPTION, allOf = ProblemDetail.class)
    record InvalidRequestProblem(List<InvalidField> errors) {
    }

    @Target(ElementType.METHOD)
    @Retention(RetentionPolicy.RUNTIME)
    @ApiResponse(responseCode = "400", description = BAD_REQUEST_DESCRIPTION,
            content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE,
                    schema = @Schema(implementation = InvalidRequestProblem.class)))
    @interface BadRequestResponse {
    }

    @Target(ElementType.METHOD)
    @Retention(RetentionPolicy.RUNTIME)
    @ApiResponse(responseCode = "404", description = NOT_FOUND_DESCRIPTION,
            content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE,
                    schema = @Schema(implementation = ProblemDetail.class)))
    @interface NotFoundResponse {
    }

    @Target(ElementType.METHOD)
    @Retention(RetentionPolicy.RUNTIME)
    @ApiResponse(responseCode = "503", description = UNAVAILABLE_DESCRIPTION,
            content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE,
                    schema = @Schema(implementation = ProblemDetail.class)))
    @interface UnavailableResponse {
    }
}
