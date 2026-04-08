package com.campusync.backend.features.user.api.dto;

/**
 * Response for POST /api/auth/forgot-password.
 *
 * <p>{@code message} is always the same generic string regardless of whether the email
 * is registered, to prevent user enumeration.
 *
 * <p>{@code resetUrl} is only non-null when {@code BYPASS_EMAIL_FEATURE=true} AND the
 * email matched an account. In all other cases it is null.
 */
public record ForgotPasswordResponse(String message, String resetUrl) {}
