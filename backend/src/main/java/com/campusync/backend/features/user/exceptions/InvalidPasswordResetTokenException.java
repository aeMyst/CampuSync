package com.campusync.backend.features.user.exceptions;

/**
 * Thrown when a submitted reset token is not found, has already been used,
 * or has passed its expiry. The intentionally vague message prevents leaking
 * which condition caused the failure to a potential attacker.
 */
public class InvalidPasswordResetTokenException extends RuntimeException {

    public InvalidPasswordResetTokenException() {
        super("This reset link is invalid or has expired.");
    }
}
