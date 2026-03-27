package com.campusync.backend.features.post.exceptions;

import java.util.UUID;

/** Thrown when a user attempts to add a reaction they have already added to a post. */
public class PostReactionAlreadyExistsException extends RuntimeException {

    public PostReactionAlreadyExistsException(UUID postId, String emoji) {
        super("Reaction '" + emoji + "' already exists on post " + postId);
    }
}
