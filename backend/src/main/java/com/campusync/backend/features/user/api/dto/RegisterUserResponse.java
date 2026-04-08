package com.campusync.backend.features.user.api.dto;

import java.util.UUID;

/**
 * Returned by POST /api/auth/register.
 *
 * <p>Exactly one field is non-null at a time:
 * <ul>
 *   <li>Normal mode: {@code verificationId} is set, {@code token} is null — the client
 *       must complete the OTP flow at {@code /verify-email}.
 *   <li>Bypass mode: {@code token} is set, {@code verificationId} is null — the user is
 *       immediately authenticated and no verification step is needed.
 * </ul>
 */
public record RegisterUserResponse(
        UUID verificationId,
        String token
) {
}
