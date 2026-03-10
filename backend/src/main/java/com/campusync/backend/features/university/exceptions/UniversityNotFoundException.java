package com.campusync.backend.features.university.exceptions;

import java.util.UUID;

public class UniversityNotFoundException extends RuntimeException {

    public UniversityNotFoundException(UUID id) {
        super("University not found: " + id);
    }
}
