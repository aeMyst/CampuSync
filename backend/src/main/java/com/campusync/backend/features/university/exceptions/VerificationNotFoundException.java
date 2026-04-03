package com.campusync.backend.features.university.exceptions;

import java.util.UUID;

public class VerificationNotFoundException extends RuntimeException {

    public VerificationNotFoundException(UUID id) {
        super("Verification not found: " + id);
    }
}
