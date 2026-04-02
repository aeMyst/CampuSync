package com.campusync.backend.features.university.exceptions;

import com.campusync.backend.features.user.exceptions.EmailAlreadyRegisteredException;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// Maps university domain exceptions to HTTP responses for all @RestController classes.
// 422 Unprocessable Entity is used for OTP errors instead of 400 because the request
// is syntactically valid — the OTP value itself is just wrong or expired.
@RestControllerAdvice
public class UniversityExceptionHandler {

    @ExceptionHandler(UniversityNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleUniversityNotFound(UniversityNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(UniversityAlreadyApprovedException.class)
    public ResponseEntity<Map<String, String>> handleUniversityAlreadyApproved(UniversityAlreadyApprovedException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(UniversityAlreadyDeniedException.class)
    public ResponseEntity<Map<String, String>> handleUniversityAlreadyDenied(UniversityAlreadyDeniedException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(DuplicateUniversityDomainException.class)
    public ResponseEntity<Map<String, String>> handleDuplicateDomain(DuplicateUniversityDomainException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(OtpCooldownException.class)
    public ResponseEntity<Map<String, String>> handleCooldown(OtpCooldownException ex) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(OtpExpiredException.class)
    public ResponseEntity<Map<String, String>> handleExpired(OtpExpiredException ex) {
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(OtpInvalidException.class)
    public ResponseEntity<Map<String, String>> handleInvalid(OtpInvalidException ex) {
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(VerificationNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleVerificationNotFound(VerificationNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(VerificationAlreadyUsedException.class)
    public ResponseEntity<Map<String, String>> handleVerificationAlreadyUsed(VerificationAlreadyUsedException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(EmailAlreadyRegisteredException.class)
    public ResponseEntity<Map<String, String>> handleEmailAlreadyRegistered(EmailAlreadyRegisteredException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
    }
}
