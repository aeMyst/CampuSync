package com.campusync.backend.features.university.exceptions;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class UniversityExceptionHandler {

    @ExceptionHandler(UniversityNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleUniversityNotFound(UniversityNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(UniversityAlreadyApprovedException.class)
    public ResponseEntity<Map<String, String>> handleUniversityAlreadyApproved(UniversityAlreadyApprovedException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(UniversityAlreadyDeniedException.class)
    public ResponseEntity<Map<String, String>> handleUniversityAlreadyDenied(UniversityAlreadyDeniedException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", exception.getMessage()));
    }
}
