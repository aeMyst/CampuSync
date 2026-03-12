package com.campusync.backend.common.exceptions;

/** Thrown when a referenced member or user cannot be found in the target entity. */
public class MemberNotFoundException extends RuntimeException {

    public MemberNotFoundException(String message) {
        super(message);
    }
}
