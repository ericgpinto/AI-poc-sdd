package com.ericpinto.financeapp.athlete.dto;

import java.util.stream.IntStream;

final class EdgeSpaces {
    private static final char BYTE_ORDER_MARK = '\uFEFF';

    private EdgeSpaces() {
    }

    static String strip(final String value) {
        final int start = IntStream.range(0, value.length())
                .filter(index -> !isSpace(value.charAt(index)))
                .findFirst()
                .orElse(value.length());
        final int end = IntStream.iterate(value.length(), index -> index > start, index -> index - 1)
                .filter(index -> !isSpace(value.charAt(index - 1)))
                .findFirst()
                .orElse(start);
        return value.substring(start, end);
    }

    private static boolean isSpace(final char character) {
        return Character.isWhitespace(character)
                || Character.isSpaceChar(character)
                || character == BYTE_ORDER_MARK;
    }
}
