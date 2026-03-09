package com.campusync.backend.features.university.api.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateUniversityRequestDto(
        @NotBlank(message = "universityName is required")
        String universityName,

        @NotBlank(message = "emailDomain is required")
        String emailDomain
) {
}
