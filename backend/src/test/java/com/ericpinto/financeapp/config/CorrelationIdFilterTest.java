package com.ericpinto.financeapp.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class CorrelationIdFilterTest {
    private final CorrelationIdFilter filter = new CorrelationIdFilter();

    @Test
    void givenTwoRequests_whenFiltered_thenEachHasItsOwnId() throws ServletException, IOException {
        final List<String> ids = new ArrayList<>();
        final FilterChain chain = (request, response) -> ids.add(MDC.get(CorrelationIdFilter.MDC_KEY));
        filter.doFilter(new MockHttpServletRequest(), new MockHttpServletResponse(), chain);
        filter.doFilter(new MockHttpServletRequest(), new MockHttpServletResponse(), chain);
        assertThat(ids).doesNotContainNull().doesNotHaveDuplicates().hasSize(2);
    }

    @Test
    void givenAFailingRequest_whenFiltered_thenTheIdIsCleared() {
        final FilterChain chain = (request, response) -> {
            throw new ServletException("failure");
        };
        assertThatThrownBy(() -> filter.doFilter(
                        new MockHttpServletRequest(), new MockHttpServletResponse(), chain))
                .isInstanceOf(ServletException.class);
        assertThat(MDC.get(CorrelationIdFilter.MDC_KEY)).isNull();
    }
}
