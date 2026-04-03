package com.campusync.backend.features.user.exceptions;

import java.util.UUID;

public class EmailNotVerifiedException extends RuntimeException {

    private final UUID verificationId;

    public EmailNotVerifiedException(UUID verificationId) {
        super("Email address has not been verified");
        this.verificationId = verificationId;
    }

    public UUID getVerificationId() {
        return verificationId;
    }
}
