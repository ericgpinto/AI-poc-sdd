package com.ericpinto.financeapp.athlete.controller;

import com.ericpinto.financeapp.athlete.dto.InvalidField;
import com.ericpinto.financeapp.athlete.dto.ValidRating;
import com.ericpinto.financeapp.athlete.enums.AthleteField;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Comparator;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import tools.jackson.databind.exc.InvalidFormatException;
import tools.jackson.databind.exc.MismatchedInputException;

@Slf4j
@RestControllerAdvice(assignableTypes = AthleteController.class)
public class AthleteRequestExceptionHandler {
    private static final String UNKNOWN_POSITION_MESSAGE = "Escolha uma das posições da lista.";
    private static final String FIELDS_KEY = "fields";

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleInvalidBody(
            final MethodArgumentNotValidException exception, final HttpServletRequest request) {
        final List<InvalidField> fields = exception.getBindingResult().getFieldErrors().stream()
                .map(error -> new InvalidField(
                        AthleteField.fromProperty(error.getField()), error.getDefaultMessage()))
                .sorted(Comparator.comparing(InvalidField::field).thenComparing(InvalidField::message))
                .toList();
        return refuse(fields, request);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail handleUnreadableBody(
            final HttpMessageNotReadableException exception, final HttpServletRequest request) {
        final Throwable cause = exception.getCause();
        if (isUnknownPosition(cause)) {
            return refuse(List.of(new InvalidField(AthleteField.POSITION, UNKNOWN_POSITION_MESSAGE)), request);
        }
        if (isNonNumericRating(cause)) {
            return refuse(List.of(new InvalidField(AthleteField.RATING, ValidRating.NOT_NUMERIC_MESSAGE)), request);
        }
        return AthleteProblemFactory.malformedRequest(request);
    }

    @ExceptionHandler({MethodArgumentTypeMismatchException.class, HandlerMethodValidationException.class})
    public ProblemDetail handleInvalidParameter(final HttpServletRequest request) {
        return AthleteProblemFactory.malformedRequest(request);
    }

    private static boolean isUnknownPosition(final Throwable cause) {
        return cause instanceof InvalidFormatException invalidFormat
                && refersTo(invalidFormat, AthleteField.POSITION);
    }

    private static boolean isNonNumericRating(final Throwable cause) {
        return cause instanceof MismatchedInputException mismatch && refersTo(mismatch, AthleteField.RATING);
    }

    private static boolean refersTo(final MismatchedInputException exception, final AthleteField field) {
        return exception.getPath().stream()
                .anyMatch(reference -> field.property().equals(reference.getPropertyName()));
    }

    private static ProblemDetail refuse(final List<InvalidField> fields, final HttpServletRequest request) {
        log.atDebug()
                .addKeyValue(FIELDS_KEY, fields.stream().map(invalid -> invalid.field().property()).toList())
                .log("Request refused by validation");
        return AthleteProblemFactory.invalidFields(fields, request);
    }
}
