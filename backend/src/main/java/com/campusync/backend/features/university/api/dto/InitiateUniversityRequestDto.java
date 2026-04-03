package com.campusync.backend.features.university.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record InitiateUniversityRequestDto(
        @NotBlank(message = "universityName is required")
        String universityName,

        @NotBlank(message = "universityEmail is required")
        @Email(message = "universityEmail must be a valid email address")
        String universityEmail
) {
}
