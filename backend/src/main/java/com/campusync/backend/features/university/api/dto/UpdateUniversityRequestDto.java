package com.campusync.backend.features.university.api.dto;

import jakarta.validation.constraints.Pattern;

// All fields are optional — a null value means "leave this field unchanged".
// This mirrors standard PATCH semantics: only provided fields are updated.
public record UpdateUniversityRequestDto(
        String universityName,

        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "color must be a valid hex colour, e.g. #3348FF")
        String color
) {
}
