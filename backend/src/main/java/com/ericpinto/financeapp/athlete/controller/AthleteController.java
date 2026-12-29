package com.ericpinto.financeapp.athlete.controller;

import static com.ericpinto.financeapp.athlete.controller.AthleteApiDocs.*;

import com.ericpinto.financeapp.athlete.dto.AthletePageResponse;
import com.ericpinto.financeapp.athlete.dto.AthleteRequest;
import com.ericpinto.financeapp.athlete.dto.AthleteResponse;
import com.ericpinto.financeapp.athlete.service.AthleteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/athletes")
@Tag(name = TAG, description = TAG_DESCRIPTION)
@RequiredArgsConstructor
public class AthleteController {
    private static final String ID_PATH = "/{id}";
    private static final String FIRST_PAGE = "0";
    private static final int MIN_PAGE = 0;

    private final AthleteService service;

    @Operation(summary = LIST_SUMMARY)
    @ApiResponse(responseCode = OK, description = LISTED)
    @BadRequestResponse
    @UnavailableResponse
    @GetMapping
    public AthletePageResponse list(
            @Parameter(description = PAGE_PARAMETER)
            @RequestParam(defaultValue = FIRST_PAGE) @Min(MIN_PAGE) final int page) {
        return service.list(page);
    }

    @Operation(summary = CREATE_SUMMARY)
    @ApiResponse(responseCode = CREATED, description = REGISTERED)
    @BadRequestResponse
    @UnavailableResponse
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AthleteResponse create(@Valid @RequestBody final AthleteRequest request) {
        return service.create(request);
    }

    @Operation(summary = UPDATE_SUMMARY)
    @ApiResponse(responseCode = OK, description = UPDATED)
    @BadRequestResponse
    @NotFoundResponse
    @UnavailableResponse
    @PutMapping(ID_PATH)
    public AthleteResponse update(
            @Parameter(description = ID_PARAMETER) @PathVariable final UUID id,
            @Valid @RequestBody final AthleteRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = DELETE_SUMMARY)
    @ApiResponse(responseCode = NO_CONTENT, description = DELETED)
    @BadRequestResponse
    @NotFoundResponse
    @UnavailableResponse
    @DeleteMapping(ID_PATH)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Parameter(description = ID_PARAMETER) @PathVariable final UUID id) {
        service.delete(id);
    }
}
