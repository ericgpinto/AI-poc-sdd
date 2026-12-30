package com.ericpinto.financeapp.athlete.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.AdditionalAnswers.returnsFirstArg;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ericpinto.financeapp.athlete.dto.AthleteRequest;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.exception.AthleteNotFoundException;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import com.ericpinto.financeapp.athlete.persistence.AthleteProfile;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AthleteServiceTest {
    private static final UUID ID = UUID.fromString("00000000-0000-0000-0000-000000000001");
    private static final Instant NOW = Instant.parse("2026-03-16T02:30:00Z");
    private static final Instant REGISTRATION = Instant.parse("2026-01-15T12:00:00Z");

    @Mock
    private AthleteRepository repository;
    private AthleteService service;

    @BeforeEach
    void createService() {
        service = new AthleteService(repository, new AthleteMapper(), Clock.fixed(NOW, ZoneOffset.UTC));
    }

    @Test
    void givenValidRequest_whenCreate_thenSavesTrimmedDataWithTheClockInstant() {
        when(repository.save(any(AthleteEntity.class))).then(returnsFirstArg());
        final AthleteResponse response = service.create(new AthleteRequest("  Ana Lima  ", Position.GOALKEEPER, null));
        final ArgumentCaptor<AthleteEntity> saved = ArgumentCaptor.forClass(AthleteEntity.class);
        verify(repository).save(saved.capture());
        assertThat(saved.getValue())
                .extracting(AthleteEntity::getName, AthleteEntity::getPosition, AthleteEntity::getCreatedAt)
                .containsExactly("Ana Lima", Position.GOALKEEPER, NOW);
        assertThat(response.registeredOn()).isEqualTo(LocalDate.parse("2026-03-15"));
    }

    @Test
    void givenExistingAthlete_whenUpdate_thenChangesDataAndKeepsCreatedAt() {
        final AthleteEntity athlete = existingAthlete();
        final AthleteResponse response =
                service.update(ID, new AthleteRequest("Carlos A. Souza", Position.FORWARD, null));
        assertThat(athlete)
                .extracting(AthleteEntity::getName, AthleteEntity::getPosition, AthleteEntity::getCreatedAt)
                .containsExactly("Carlos A. Souza", Position.FORWARD, REGISTRATION);
        assertThat(response.name()).isEqualTo("Carlos A. Souza");
        assertThat(response.registeredOn()).isEqualTo(LocalDate.parse("2026-01-15"));
    }

    @Test
    void givenUnknownId_whenUpdate_thenThrowsNotFoundWithoutTheName() {
        when(repository.findById(ID)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.update(ID, new AthleteRequest("Ana Lima", Position.PIVOT, null)))
                .isInstanceOf(AthleteNotFoundException.class)
                .hasMessageContaining(ID.toString())
                .hasMessageNotContaining("Ana Lima");
        verify(repository, never()).save(any());
    }

    @Test
    void givenExistingAthlete_whenDelete_thenRemovesIt() {
        final AthleteEntity athlete = existingAthlete();
        service.delete(ID);
        verify(repository).delete(athlete);
    }

    @Test
    void givenUnknownId_whenDelete_thenThrowsNotFoundAndDeletesNothing() {
        when(repository.findById(ID)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.delete(ID)).isInstanceOf(AthleteNotFoundException.class);
        verify(repository, never()).delete(any());
    }

    private AthleteEntity existingAthlete() {
        final AthleteProfile profile = new AthleteProfile("Carlos Souza", Position.MIDFIELDER, null);
        final AthleteEntity athlete = AthleteEntity.register(profile, REGISTRATION);
        when(repository.findById(ID)).thenReturn(Optional.of(athlete));
        return athlete;
    }
}
