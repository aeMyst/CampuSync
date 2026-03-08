package com.campusync.backend.features.university.exceptions;

import java.util.UUID;

public class UniversityAlreadyApprovedException extends RuntimeException {

    public UniversityAlreadyApprovedException(UUID id) {
        super("University is already approved: " + id);
    }
}
