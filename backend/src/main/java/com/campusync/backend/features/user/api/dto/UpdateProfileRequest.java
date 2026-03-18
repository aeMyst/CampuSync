package com.campusync.backend.features.user.api.dto;

import jakarta.validation.constraints.Email;

public record UpdateProfileRequest(
        String firstName,
        String lastName,
        @Email(message = "email must be a valid email address")
        String email
) {
}
