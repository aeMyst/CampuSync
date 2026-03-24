package com.campusync.backend.features.post.exceptions;

import java.util.UUID;

/** Thrown when a requested post does not exist in the database. */
public class PostNotFoundException extends RuntimeException {

    public PostNotFoundException(UUID postId) {
        super("Post not found: " + postId);
    }
}
