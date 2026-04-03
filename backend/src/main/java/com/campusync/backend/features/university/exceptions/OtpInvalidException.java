package com.campusync.backend.features.university.exceptions;

public class OtpInvalidException extends RuntimeException {

    public OtpInvalidException() {
        super("The verification code is incorrect");
    }
}
