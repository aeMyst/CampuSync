package com.campusync.backend.features.university.exceptions;

public class OtpExpiredException extends RuntimeException {

    public OtpExpiredException() {
        super("The verification code has expired. Please request a new one.");
    }
}
