package com.campusync.backend.features.university.exceptions;

import java.util.UUID;

public class UniversityAlreadyDeniedException extends RuntimeException {

    public UniversityAlreadyDeniedException(UUID id) {
        super("University is already denied: " + id);
    }
}
