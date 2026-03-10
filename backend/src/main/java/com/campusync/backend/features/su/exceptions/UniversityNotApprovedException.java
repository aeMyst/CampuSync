package com.campusync.backend.features.su.exceptions;

import java.util.UUID;

public class UniversityNotApprovedException extends RuntimeException {

    public UniversityNotApprovedException(UUID universityId) {
        super("University is not approved: " + universityId);
    }
}
