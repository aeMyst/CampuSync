package com.campusync.backend.features.su.exceptions;

import java.util.UUID;

public class StudentUnionNotFoundException extends RuntimeException {

    public StudentUnionNotFoundException(UUID suId) {
        super("Student union not found: " + suId);
    }
}
