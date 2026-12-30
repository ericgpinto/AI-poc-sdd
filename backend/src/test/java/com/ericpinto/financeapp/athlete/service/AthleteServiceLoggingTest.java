package com.ericpinto.financeapp.athlete.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.AdditionalAnswers.returnsFirstArg;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.ericpinto.financeapp.athlete.dto.AthleteRequest;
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
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith({MockitoExtension.class, OutputCaptureExtension.class})
class AthleteServiceLoggingTest {
    private static final UUID ID = UUID.fromString("00000000-0000-0000-0000-000000000001");

    @Mock
    private AthleteRepository repository;

    @Test
    void givenWriteOperations_whenLogged_thenTheAthleteNameAndRatingNeverAppear(final CapturedOutput output) {
        final AthleteService service =
                new AthleteService(repository, new AthleteMapper(), Clock.fixed(Instant.EPOCH, ZoneOffset.UTC));
        final AthleteProfile profile = new AthleteProfile("Ana Lima", Position.PIVOT, null);
        final AthleteEntity athlete = AthleteEntity.register(profile, Instant.EPOCH);
        when(repository.save(any(AthleteEntity.class))).then(returnsFirstArg());
        when(repository.findById(ID)).thenReturn(Optional.of(athlete));
        service.create(new AthleteRequest("Ana Lima", Position.PIVOT, BigDecimal.ONE));
        service.update(ID, new AthleteRequest("Bruna Reis", Position.WINGER, BigDecimal.TEN));
        service.delete(ID);
        assertThat(output)
                .contains("Athlete registered", "Athlete updated", "Athlete deleted")
                .doesNotContain("Ana Lima", "Bruna Reis", "rating");
    }
}
