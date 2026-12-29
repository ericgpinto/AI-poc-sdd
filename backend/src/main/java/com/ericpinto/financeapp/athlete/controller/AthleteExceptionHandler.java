package com.ericpinto.financeapp.athlete.controller;

import com.ericpinto.financeapp.athlete.exception.AthleteNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import java.sql.SQLException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.NestedRuntimeException;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.ProblemDetail;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.orm.jpa.JpaSystemException;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.transaction.TransactionSystemException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@Slf4j
@RestControllerAdvice(assignableTypes = AthleteController.class)
public class AthleteExceptionHandler {
    private static final String ID_KEY = "athleteId";

    @ExceptionHandler(AthleteNotFoundException.class)
    public ProblemDetail handleNotFound(final HttpServletRequest request) {
        return AthleteProblemFactory.notFound(request);
    }

    @ExceptionHandler(ObjectOptimisticLockingFailureException.class)
    public ProblemDetail handleRemovedConcurrently(
            final ObjectOptimisticLockingFailureException exception, final HttpServletRequest request) {
        log.atInfo()
                .addKeyValue(ID_KEY, exception.getIdentifier())
                .log("Athlete removed by a concurrent request");
        return AthleteProblemFactory.notFound(request);
    }

    @ExceptionHandler({DataAccessResourceFailureException.class, CannotCreateTransactionException.class})
    public ProblemDetail handleUnavailable(
            final RuntimeException exception, final HttpServletRequest request) {
        log.atError().setCause(exception).log("Database unavailable");
        return AthleteProblemFactory.unavailable(request);
    }

    @ExceptionHandler({JpaSystemException.class, TransactionSystemException.class})
    public ProblemDetail handleBrokenTransaction(
            final NestedRuntimeException exception, final HttpServletRequest request) {
        if (!(exception.getMostSpecificCause() instanceof SQLException)) throw exception;
        return handleUnavailable(exception, request);
    }
}
