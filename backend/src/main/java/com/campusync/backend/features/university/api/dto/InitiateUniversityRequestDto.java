package com.campusync.backend.features.university.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record InitiateUniversityRequestDto(
        @NotBlank(message = "universityName is required")
        String universityName,

        @NotBlank(message = "universityEmail is required")
        @Email(message = "universityEmail must be a valid email address")
        String universityEmail,

        // Validated strictly to 6-digit hex so we can persist it directly without
        // any sanitisation step — prevents injection via the CSS custom property.
        @NotBlank(message = "color is required")
        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "color must be a valid hex colour, e.g. #3348FF")
        String color
) {
}
