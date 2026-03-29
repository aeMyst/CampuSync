package com.campusync.backend.features.post.exceptions;

import java.util.UUID;

/** Thrown when a requested comment does not exist in the database. */
public class CommentNotFoundException extends RuntimeException {

    public CommentNotFoundException(UUID id) {
        super("Comment not found: " + id);
    }
}
