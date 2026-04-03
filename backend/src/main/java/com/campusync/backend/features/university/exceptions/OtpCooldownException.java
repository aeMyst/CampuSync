package com.campusync.backend.features.university.exceptions;

public class OtpCooldownException extends RuntimeException {

    public OtpCooldownException() {
        super("Please wait 60 seconds before requesting a new code");
    }
}
