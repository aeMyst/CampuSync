package com.campusync.backend.features.university.exceptions;

public class VerificationAlreadyUsedException extends RuntimeException {

    public VerificationAlreadyUsedException() {
        super("This verification has already been completed");
    }
}
