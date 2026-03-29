package com.campusync.backend.features.post.exceptions;

import java.util.UUID;

/** Thrown when a user attempts to remove a reaction that does not exist on a post. */
public class PostReactionNotFoundException extends RuntimeException {

    public PostReactionNotFoundException(UUID postId, String emoji) {
        super("Reaction '" + emoji + "' not found on post " + postId);
    }
}
