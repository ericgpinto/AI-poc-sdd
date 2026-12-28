package com.ericpinto.financeapp.athlete.service;

import com.ericpinto.financeapp.athlete.dto.AthletePageResponse;
import com.ericpinto.financeapp.athlete.dto.AthleteRequest;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.enums.AthleteOperation;
import com.ericpinto.financeapp.athlete.exception.AthleteNotFoundException;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AthleteService {
    private static final int PAGE_SIZE = 10;
    private static final int MAX_PAGE_INDEX = Integer.MAX_VALUE / PAGE_SIZE;
    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "createdAt", "id");
    private static final String ID_KEY = "athleteId";
    private static final String POSITION_KEY = "position";
    private static final String OPERATION_KEY = "operation";

    private final AthleteRepository repository;
    private final AthleteMapper mapper;
    private final Clock clock;

    @Transactional(readOnly = true)
    public AthletePageResponse list(final int page) {
        final Page<AthleteEntity> found = findPage(Math.min(page, MAX_PAGE_INDEX));
        if (!found.isEmpty() || page == 0) return mapper.toPageResponse(found);
        if (found.getTotalPages() == 0) return mapper.toPageResponse(Page.empty(pageRequest(0)));
        return mapper.toPageResponse(findPage(found.getTotalPages() - 1));
    }

    @Transactional
    public AthleteResponse create(final AthleteRequest request) {
        final Instant now = Instant.now(clock);
        final AthleteEntity saved =
                repository.save(AthleteEntity.register(request.name(), request.position(), now));
        log.atInfo()
                .addKeyValue(ID_KEY, saved.getId())
                .addKeyValue(POSITION_KEY, saved.getPosition())
                .log("Athlete registered");
        return mapper.toResponse(saved);
    }

    @Transactional
    public AthleteResponse update(final UUID id, final AthleteRequest request) {
        final AthleteEntity athlete = findExisting(id, AthleteOperation.UPDATE);
        athlete.update(request.name(), request.position());
        log.atInfo()
                .addKeyValue(ID_KEY, id)
                .addKeyValue(POSITION_KEY, athlete.getPosition())
                .log("Athlete updated");
        return mapper.toResponse(athlete);
    }

    @Transactional
    public void delete(final UUID id) {
        repository.delete(findExisting(id, AthleteOperation.DELETE));
        log.atInfo().addKeyValue(ID_KEY, id).log("Athlete deleted");
    }

    private Page<AthleteEntity> findPage(final int page) {
        return repository.findAll(pageRequest(page));
    }

    private static PageRequest pageRequest(final int page) {
        return PageRequest.of(page, PAGE_SIZE, NEWEST_FIRST);
    }

    private AthleteEntity findExisting(final UUID id, final AthleteOperation operation) {
        return repository.findById(id).orElseThrow(() -> notFound(id, operation));
    }

    private AthleteNotFoundException notFound(final UUID id, final AthleteOperation operation) {
        log.atInfo()
                .addKeyValue(ID_KEY, id)
                .addKeyValue(OPERATION_KEY, operation)
                .log("Athlete not found");
        return new AthleteNotFoundException(id);
    }
}
