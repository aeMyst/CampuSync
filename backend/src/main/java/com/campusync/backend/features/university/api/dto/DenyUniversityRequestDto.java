package com.campusync.backend.features.university.api.dto;

import jakarta.validation.constraints.NotBlank;

public record DenyUniversityRequestDto(
        @NotBlank(message = "Deny reason must not be blank")
        String denyReason
) {
}
