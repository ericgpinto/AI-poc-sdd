package com.ericpinto.financeapp.athlete.controller;

import com.ericpinto.financeapp.athlete.dto.InvalidField;
import jakarta.servlet.http.HttpServletRequest;
import java.net.URI;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;

final class AthleteProblemFactory {
    private static final URI DEFAULT_TYPE = URI.create("about:blank");
    private static final String ERRORS_PROPERTY = "errors";
    private static final String NOT_FOUND_TITLE = "Atleta não encontrado";
    private static final String NOT_FOUND_DETAIL = "O atleta solicitado não existe ou já foi excluído.";
    private static final String UNAVAILABLE_TITLE = "Serviço indisponível";
    private static final String UNAVAILABLE_DETAIL =
            "Não foi possível concluir a operação. Tente novamente em instantes.";
    private static final String INVALID_FIELDS_TITLE = "Dados inválidos";
    private static final String INVALID_FIELDS_DETAIL = "Corrija os campos indicados e tente novamente.";
    private static final String MALFORMED_TITLE = "Requisição malformada";
    private static final String MALFORMED_DETAIL = "Verifique os parâmetros e o corpo da requisição.";

    private AthleteProblemFactory() {
    }

    static ProblemDetail notFound(final HttpServletRequest request) {
        final ProblemDetail problem = problem(HttpStatus.NOT_FOUND, NOT_FOUND_DETAIL, request);
        problem.setTitle(NOT_FOUND_TITLE);
        return problem;
    }

    static ProblemDetail unavailable(final HttpServletRequest request) {
        final ProblemDetail problem = problem(HttpStatus.SERVICE_UNAVAILABLE, UNAVAILABLE_DETAIL, request);
        problem.setTitle(UNAVAILABLE_TITLE);
        return problem;
    }

    static ProblemDetail invalidFields(final List<InvalidField> fields, final HttpServletRequest request) {
        final ProblemDetail problem = problem(HttpStatus.BAD_REQUEST, INVALID_FIELDS_DETAIL, request);
        problem.setTitle(INVALID_FIELDS_TITLE);
        problem.setProperty(ERRORS_PROPERTY, fields);
        return problem;
    }

    static ProblemDetail malformedRequest(final HttpServletRequest request) {
        final ProblemDetail problem = problem(HttpStatus.BAD_REQUEST, MALFORMED_DETAIL, request);
        problem.setTitle(MALFORMED_TITLE);
        return problem;
    }

    private static ProblemDetail problem(
            final HttpStatus status, final String detail, final HttpServletRequest request) {
        final ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setType(DEFAULT_TYPE);
        problem.setInstance(URI.create(request.getRequestURI()));
        return problem;
    }
}
