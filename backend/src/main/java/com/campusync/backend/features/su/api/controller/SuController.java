package com.campusync.backend.features.su.api.controller;

import com.campusync.backend.features.su.api.dto.CreateSuRequestDto;
import com.campusync.backend.features.su.api.dto.CreateSuResponseDto;
import com.campusync.backend.features.su.application.CreateSuService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** REST endpoints for Student Union management. */
@RestController
@RequestMapping("/api/su")
public class SuController {

    private final CreateSuService createSuService;

    public SuController(CreateSuService createSuService) {
        this.createSuService = createSuService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a Student Union (ADMIN only)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<CreateSuResponseDto> create(@Valid @RequestBody CreateSuRequestDto request) {
        CreateSuResponseDto response = createSuService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
