package com.campusync.backend.features.su.exceptions;

import java.util.UUID;

public class SuUniversityNotFoundException extends RuntimeException {

    public SuUniversityNotFoundException(UUID universityId) {
        super("University not found: " + universityId);
    }
}
