package com.ericpinto.financeapp.athlete.dto;

import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import java.math.BigDecimal;
import java.util.Objects;

public class RatingValidator implements ConstraintValidator<ValidRating, BigDecimal> {
    private static final BigDecimal MIN_RATING = new BigDecimal(ValidRating.MIN_RATING);
    private static final BigDecimal MAX_RATING = new BigDecimal(ValidRating.MAX_RATING);

    @Override
    public boolean isValid(final BigDecimal rating, final ConstraintValidatorContext context) {
        if (Objects.isNull(rating)) return true;
        if (isOutOfRange(rating)) return refuse(context, ValidRating.RANGE_MESSAGE);
        return rating.scale() <= AthleteEntity.RATING_SCALE;
    }

    private static boolean isOutOfRange(final BigDecimal rating) {
        return rating.compareTo(MIN_RATING) < 0 || rating.compareTo(MAX_RATING) > 0;
    }

    private static boolean refuse(final ConstraintValidatorContext context, final String message) {
        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(message).addConstraintViolation();
        return false;
    }
}
