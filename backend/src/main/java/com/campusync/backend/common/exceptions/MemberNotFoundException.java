package com.campusync.backend.common.exceptions;

/** Thrown when a target user is not an active member of the entity being acted upon. */
public class MemberNotFoundException extends RuntimeException {

    public MemberNotFoundException(String message) {
        super(message);
    }
}
