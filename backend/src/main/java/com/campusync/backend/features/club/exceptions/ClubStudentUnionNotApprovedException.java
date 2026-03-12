package com.campusync.backend.features.club.exceptions;

import java.util.UUID;

/** Thrown when a club creation request targets a Student Union that is not yet APPROVED. */
public class ClubStudentUnionNotApprovedException extends RuntimeException {

    public ClubStudentUnionNotApprovedException(UUID studentUnionId) {
        super("Student Union is not approved: " + studentUnionId);
    }
}
