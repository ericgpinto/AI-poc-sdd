package com.ericpinto.financeapp.athlete.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ericpinto.financeapp.athlete.dto.AthletePageResponse;
import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import com.ericpinto.financeapp.athlete.persistence.AthleteProfile;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@ExtendWith(MockitoExtension.class)
class AthleteServiceListTest {
    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "createdAt", "id");

    @Mock
    private AthleteRepository repository;
    private AthleteService service;

    @BeforeEach
    void createService() {
        service = new AthleteService(repository, new AthleteMapper(), Clock.fixed(Instant.EPOCH, ZoneOffset.UTC));
    }

    @Test
    void givenPageRequested_whenList_thenAsksForTenNewestFirst() {
        when(repository.findAll(any(Pageable.class))).thenReturn(pageOf(0, 0));
        service.list(0);
        verify(repository).findAll(PageRequest.of(0, 10, NEWEST_FIRST));
    }

    @Test
    void givenPageBeyondTheLast_whenList_thenReturnsTheLastPage() {
        when(repository.findAll(PageRequest.of(5, 10, NEWEST_FIRST))).thenReturn(pageOf(5, 11));
        when(repository.findAll(PageRequest.of(1, 10, NEWEST_FIRST))).thenReturn(pageOf(1, 11, athlete()));
        final AthletePageResponse response = service.list(5);
        assertThat(response.page()).isEqualTo(1);
        assertThat(response.content()).hasSize(1);
        assertThat(response.totalPages()).isEqualTo(2);
    }

    @Test
    void givenNoAthletes_whenList_thenReturnsEmptyPageWithASingleQuery() {
        when(repository.findAll(any(Pageable.class))).thenReturn(pageOf(0, 0));
        final AthletePageResponse response = service.list(0);
        assertThat(response).isEqualTo(new AthletePageResponse(List.of(), 0, 10, 0, 0));
        verify(repository, times(1)).findAll(any(Pageable.class));
    }

    @Test
    void givenNoAthletes_whenListBeyondTheFirstPage_thenReportsTheFirstPage() {
        when(repository.findAll(any(Pageable.class))).thenReturn(pageOf(3, 0));
        final AthletePageResponse response = service.list(3);
        assertThat(response).isEqualTo(new AthletePageResponse(List.of(), 0, 10, 0, 0));
        verify(repository, times(1)).findAll(any(Pageable.class));
    }

    @Test
    void givenHugePageNumber_whenList_thenKeepsTheOffsetWithinTheDatabaseLimit() {
        when(repository.findAll(any(Pageable.class))).thenReturn(pageOf(0, 0));
        service.list(Integer.MAX_VALUE);
        final ArgumentCaptor<Pageable> requested = ArgumentCaptor.forClass(Pageable.class);
        verify(repository).findAll(requested.capture());
        assertThat(requested.getValue().getOffset()).isLessThanOrEqualTo(Integer.MAX_VALUE);
    }

    private static Page<AthleteEntity> pageOf(final int page, final long total, final AthleteEntity... content) {
        return new PageImpl<>(List.of(content), PageRequest.of(page, 10, NEWEST_FIRST), total);
    }

    private static AthleteEntity athlete() {
        return AthleteEntity.register(
                new AthleteProfile("Ana Lima", Position.GOALKEEPER, null), Instant.parse("2026-01-02T12:00:00Z"));
    }
}
