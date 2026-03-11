package com.campusync.backend.features.su.exceptions;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class SuExceptionHandler {

    @ExceptionHandler(StudentUnionNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleStudentUnionNotFound(StudentUnionNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(SuUniversityNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleUniversityNotFound(SuUniversityNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(UniversityNotApprovedException.class)
    public ResponseEntity<Map<String, String>> handleUniversityNotApproved(UniversityNotApprovedException exception) {
        // 422 Unprocessable Entity: request is valid but the university isn't in an approved state
        return ResponseEntity.status(422)
                .body(Map.of("error", exception.getMessage()));
    }
}
