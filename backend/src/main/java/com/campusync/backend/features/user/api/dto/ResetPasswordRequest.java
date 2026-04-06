package com.campusync.backend.features.user.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Request body for POST /api/auth/reset-password.
 *
 * <p>{@code token} is the raw UUID string from the emailed link — the service
 * hashes it before comparing against the stored digest, so plaintext is never
 * written to the database.
 */
public record ResetPasswordRequest(
        @NotBlank String token,
        @NotBlank @Size(min = 8) String newPassword
) {}
