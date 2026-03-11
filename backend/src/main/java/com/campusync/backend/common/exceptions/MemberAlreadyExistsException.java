package com.campusync.backend.common.exceptions;

/** Thrown when a user is already an active member of the target entity. */
public class MemberAlreadyExistsException extends RuntimeException {

    public MemberAlreadyExistsException(String message) {
        super(message);
    }
}
