package com.ericpinto.financeapp.athlete.dto;

import java.math.BigDecimal;
import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.deser.std.StdDeserializer;

class RatingDeserializer extends StdDeserializer<BigDecimal> {
    RatingDeserializer() {
        super(BigDecimal.class);
    }

    @Override
    public BigDecimal deserialize(final JsonParser parser, final DeserializationContext context) {
        if (parser.currentToken().isNumeric()) return parser.getDecimalValue();
        return (BigDecimal) context.handleUnexpectedToken(BigDecimal.class, parser);
    }
}
