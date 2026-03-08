package com.campusync.backend.features.university.api.controller;

import com.campusync.backend.features.university.api.dto.CreateUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.CreateUniversityResponseDto;
import com.campusync.backend.features.university.application.CreateUniversityRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/universities")
public class UniversityController {

    private final CreateUniversityRequestService createUniversityRequestService;

    public UniversityController(CreateUniversityRequestService createUniversityRequestService) {
        this.createUniversityRequestService = createUniversityRequestService;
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

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationErrors(MethodArgumentNotValidException exception) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fieldError : exception.getBindingResult().getFieldErrors()) {
            errors.put(fieldError.getField(), fieldError.getDefaultMessage());
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errors);
    }
}
