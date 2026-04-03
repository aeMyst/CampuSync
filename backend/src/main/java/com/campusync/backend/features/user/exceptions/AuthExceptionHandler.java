package com.campusync.backend.features.user.exceptions;

import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class AuthExceptionHandler {

    @ExceptionHandler(EmailNotVerifiedException.class)
    public ResponseEntity<Map<String, Object>> handleEmailNotVerified(EmailNotVerifiedException ex) {
        // LinkedHashMap preserves insertion order so the JSON fields arrive in a predictable
        // sequence (code → verificationId → message) for easier client-side consumption.
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("code", "EMAIL_NOT_VERIFIED");
        body.put("verificationId", ex.getVerificationId());
        body.put("message", ex.getMessage());
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(body);
    }
}
