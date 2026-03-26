package com.campusync.backend.features.tags.exceptions;

import java.util.UUID;

public class PostNotFoundException extends RuntimeException {

    public PostNotFoundException(UUID postId) {
        super("Post not found: " + postId);
    }
}
