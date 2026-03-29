package com.campusync.backend.features.post.exceptions;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.post.exceptions.CommentNotFoundException;
import com.campusync.backend.features.post.exceptions.PostPhotoNotFoundException;
import com.campusync.backend.features.post.exceptions.PostReactionAlreadyExistsException;
import com.campusync.backend.features.post.exceptions.PostReactionNotFoundException;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Translates post-domain exceptions into HTTP responses.
 * Kept in the post package so it only catches exceptions thrown by post-related controllers.
 */
@RestControllerAdvice
public class PostExceptionHandler {

    @ExceptionHandler(PostNotFoundException.class)
    public ResponseEntity<Map<String, String>> handlePostNotFound(PostNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(CommentNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleCommentNotFound(CommentNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(PostPhotoNotFoundException.class)
    public ResponseEntity<Map<String, String>> handlePostPhotoNotFound(PostPhotoNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(PostNotEditableException.class)
    public ResponseEntity<Map<String, String>> handlePostNotEditable(PostNotEditableException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(InsufficientPermissionsException.class)
    public ResponseEntity<Map<String, String>> handleInsufficientPermissions(InsufficientPermissionsException exception) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleIllegalArgument(IllegalArgumentException exception) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(PostReactionAlreadyExistsException.class)
    public ResponseEntity<Map<String, String>> handlePostReactionAlreadyExists(PostReactionAlreadyExistsException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(PostReactionNotFoundException.class)
    public ResponseEntity<Map<String, String>> handlePostReactionNotFound(PostReactionNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", exception.getMessage()));
    }
}
