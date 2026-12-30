package com.ericpinto.financeapp.athlete.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.AdditionalAnswers.returnsFirstArg;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ericpinto.financeapp.athlete.dto.AthleteRequest;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.enums.Position;
import com.ericpinto.financeapp.athlete.persistence.AthleteEntity;
import com.ericpinto.financeapp.athlete.persistence.AthleteProfile;
import com.ericpinto.financeapp.athlete.persistence.AthleteRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AthleteServiceRatingTest {
    private static final UUID ID = UUID.fromString("00000000-0000-0000-0000-000000000001");

    @Mock
    private AthleteRepository repository;
    private AthleteService service;

    @BeforeEach
    void createService() {
        service = new AthleteService(repository, new AthleteMapper(), Clock.fixed(Instant.EPOCH, ZoneOffset.UTC));
    }

    @Test
    void givenRating_whenCreate_thenTheSavedAthleteAndTheResponseHaveIt() {
        when(repository.save(any(AthleteEntity.class))).then(returnsFirstArg());
        final AthleteResponse response = service.create(requestRated(new BigDecimal("8.5")));
        final ArgumentCaptor<AthleteEntity> saved = ArgumentCaptor.forClass(AthleteEntity.class);
        verify(repository).save(saved.capture());
        assertThat(saved.getValue().getRating()).isEqualTo(new BigDecimal("8.5"));
        assertThat(response.rating()).isEqualTo(new BigDecimal("8.5"));
    }

    @ParameterizedTest
    @CsvSource(nullValues = "none", value = {"7.5, 7.5", "7, 7.0", "none, none"})
    void givenRatedAthlete_whenUpdate_thenTheRatingIsReplacedOrRemoved(
            final BigDecimal rating, final BigDecimal expected) {
        final AthleteProfile profile = new AthleteProfile("Ana Lima", Position.PIVOT, new BigDecimal("6.0"));
        final AthleteEntity athlete = AthleteEntity.register(profile, Instant.EPOCH);
        when(repository.findById(ID)).thenReturn(Optional.of(athlete));
        final AthleteResponse response = service.update(ID, requestRated(rating));
        assertThat(response.rating()).isEqualTo(expected);
        assertThat(athlete.getRating()).isEqualTo(expected);
    }

    private static AthleteRequest requestRated(final BigDecimal rating) {
        return new AthleteRequest("Ana Lima", Position.PIVOT, rating);
    }
}
