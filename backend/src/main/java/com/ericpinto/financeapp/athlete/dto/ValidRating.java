package com.ericpinto.financeapp.athlete.dto;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Documented
@Constraint(validatedBy = RatingValidator.class)
@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidRating {
    String MIN_RATING = "0";
    String MAX_RATING = "10";
    String NOT_NUMERIC_MESSAGE = "Informe a nota em números, por exemplo 7,5.";
    String RANGE_MESSAGE = "Informe uma nota de 0,0 a 10,0.";
    String DECIMAL_PLACES_MESSAGE = "Informe a nota com no máximo uma casa decimal, por exemplo 7,5.";

    String message() default DECIMAL_PLACES_MESSAGE;

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
