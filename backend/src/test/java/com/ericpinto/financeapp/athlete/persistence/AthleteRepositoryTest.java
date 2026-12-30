package com.ericpinto.financeapp.athlete.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.ericpinto.financeapp.TestcontainersConfiguration;
import com.ericpinto.financeapp.athlete.enums.Position;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestConstructor;

@DataJpaTest
@Import(TestcontainersConfiguration.class)
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class AthleteRepositoryTest {
    private static final int TOTAL_ATHLETES = 23;
    private static final int PAGE_SIZE = 10;
    private static final int TIED_GROUP_SIZE = 4;
    private static final Instant FIRST_REGISTRATION = Instant.parse("2026-01-15T12:00:00Z");
    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "createdAt", "id");
    private static final String INSERT_ATHLETE = """
            INSERT INTO athlete (id, name, position, created_at)
            VALUES (gen_random_uuid(), 'Ana Lima', ?, now())
            """;

    private final AthleteRepository repository;
    private final JdbcTemplate jdbcTemplate;

    @BeforeEach
    void cleanTable() {
        repository.deleteAllInBatch();
    }

    @Test
    void givenTiedCreationInstants_whenPaginated_thenEveryAthleteAppearsOnceInStableOrder() {
        final List<AthleteEntity> saved = repository.saveAllAndFlush(athletesWithTiedInstants());
        final List<Page<AthleteEntity>> pages = IntStream.range(0, 3).mapToObj(this::findPage).toList();
        assertThat(pages).extracting(Page::getNumberOfElements).containsExactly(10, 10, 3);
        assertThat(pages)
                .flatExtracting(Page::getContent)
                .extracting(AthleteEntity::getId)
                .containsExactlyElementsOf(newestFirst(saved).stream().map(AthleteEntity::getId).toList());
    }

    @Test
    void givenPositionOutsideTheList_whenInsertedDirectly_thenTheSchemaRejectsIt() {
        assertThatThrownBy(() -> jdbcTemplate.update(INSERT_ATHLETE, "LATERAL"))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("ck_athlete_position");
    }

    private Page<AthleteEntity> findPage(final int page) {
        return repository.findAll(PageRequest.of(page, PAGE_SIZE, NEWEST_FIRST));
    }

    private static List<AthleteEntity> athletesWithTiedInstants() {
        return IntStream.range(0, TOTAL_ATHLETES)
                .mapToObj(index -> AthleteEntity.register(
                        new AthleteProfile("Athlete %d".formatted(index), Position.MIDFIELDER, null),
                        FIRST_REGISTRATION.plusSeconds(index / TIED_GROUP_SIZE)))
                .toList();
    }

    private static List<AthleteEntity> newestFirst(final List<AthleteEntity> athletes) {
        final Comparator<AthleteEntity> oldestFirst = Comparator
                .comparing(AthleteEntity::getCreatedAt)
                .thenComparing(athlete -> athlete.getId().toString());
        return athletes.stream().sorted(oldestFirst.reversed()).toList();
    }
}
