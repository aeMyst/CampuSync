package com.campusync.backend.features.university.api.controller;

import com.campusync.backend.features.university.api.dto.ApproveUniversityResponseDto;
import com.campusync.backend.features.university.api.dto.CreateUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.CreateUniversityResponseDto;
import com.campusync.backend.features.university.application.ApproveUniversityService;
import com.campusync.backend.features.university.application.CreateUniversityRequestService;
import com.campusync.backend.features.university.exceptions.UniversityNotFoundException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/universities")
public class UniversityController {

    private final CreateUniversityRequestService createUniversityRequestService;
    private final ApproveUniversityService approveUniversityService;

    public UniversityController(
            CreateUniversityRequestService createUniversityRequestService,
            ApproveUniversityService approveUniversityService
    ) {
        this.createUniversityRequestService = createUniversityRequestService;
        this.approveUniversityService = approveUniversityService;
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

    @ExceptionHandler(UniversityNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleUniversityNotFound(UniversityNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationErrors(MethodArgumentNotValidException exception) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fieldError : exception.getBindingResult().getFieldErrors()) {
            errors.put(fieldError.getField(), fieldError.getDefaultMessage());
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errors);
    }
}
