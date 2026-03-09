package com.campusync.backend.features.su.exceptions;

import java.util.UUID;

public class SuUserNotFoundException extends RuntimeException {

    public SuUserNotFoundException(UUID userId) {
        super("User not found: " + userId);
    }
}
