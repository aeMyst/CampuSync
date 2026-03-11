package com.campusync.backend.features.club.exceptions;

import java.util.UUID;

/** Thrown when the Student Union referenced in a club creation request does not exist. */
public class ClubStudentUnionNotFoundException extends RuntimeException {

    public ClubStudentUnionNotFoundException(UUID studentUnionId) {
        super("Student Union not found: " + studentUnionId);
    }
}
