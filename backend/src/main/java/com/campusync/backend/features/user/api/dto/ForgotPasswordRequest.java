package com.campusync.backend.features.user.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * Request body for POST /api/auth/forgot-password.
 *
 * <p>Only an email is required. No password or additional identity proof
 * is needed at this stage — the reset link itself acts as the second factor.
 */
public record ForgotPasswordRequest(
        @NotBlank @Email String email
) {}
