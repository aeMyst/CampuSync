package com.campusync.backend.features.club.exceptions;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ClubExceptionHandler {

    @ExceptionHandler(ClubNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleClubNotFound(ClubNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(ClubStudentUnionNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleStudentUnionNotFound(ClubStudentUnionNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(ClubStudentUnionNotApprovedException.class)
    public ResponseEntity<Map<String, String>> handleStudentUnionNotApproved(ClubStudentUnionNotApprovedException exception) {
        // 422 Unprocessable Entity: request is valid but the SU isn't in an approved state
        return ResponseEntity.status(422)
                .body(Map.of("error", exception.getMessage()));
    }
}
