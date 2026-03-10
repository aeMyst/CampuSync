package com.campusync.backend.features.university.api.controller;

import com.campusync.backend.features.university.api.dto.ApproveUniversityResponseDto;
import com.campusync.backend.features.university.api.dto.CreateUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.CreateUniversityResponseDto;
import com.campusync.backend.features.university.api.dto.DenyUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.DenyUniversityResponseDto;
import com.campusync.backend.features.university.application.ApproveUniversityService;
import com.campusync.backend.features.university.application.CreateUniversityRequestService;
import com.campusync.backend.features.university.application.DenyUniversityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** REST endpoints for university registration and approval workflow. */
@RestController
@RequestMapping("/api/universities")
public class UniversityController {

    private final CreateUniversityRequestService createUniversityRequestService;
    private final ApproveUniversityService approveUniversityService;
    private final DenyUniversityService denyUniversityService;

    public UniversityController(
            CreateUniversityRequestService createUniversityRequestService,
            ApproveUniversityService approveUniversityService,
            DenyUniversityService denyUniversityService
    ) {
        this.createUniversityRequestService = createUniversityRequestService;
        this.approveUniversityService = approveUniversityService;
        this.denyUniversityService = denyUniversityService;
    }

    @PostMapping("/createRequest")
    @Operation(summary = "Submit a university registration request", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<CreateUniversityResponseDto> createRequest(
            @Valid @RequestBody CreateUniversityRequestDto request,
            Principal principal
    ) {
        CreateUniversityResponseDto response = createUniversityRequestService.create(request, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Approve a university registration request (ADMIN only)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApproveUniversityResponseDto> approve(
            @PathVariable UUID id,
            Principal principal
    ) {
        ApproveUniversityResponseDto response = approveUniversityService.approve(id, principal.getName());
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/deny")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Deny a university registration request (ADMIN only)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<DenyUniversityResponseDto> deny(
            @PathVariable UUID id,
            @Valid @RequestBody DenyUniversityRequestDto request,
            Principal principal
    ) {
        DenyUniversityResponseDto response = denyUniversityService.deny(id, principal.getName(), request);
        return ResponseEntity.ok(response);
    }
}
