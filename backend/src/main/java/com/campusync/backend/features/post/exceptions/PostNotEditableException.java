package com.campusync.backend.features.post.exceptions;

import java.util.UUID;

/** Thrown when a caller attempts to edit or delete a PUBLISHED or EXPIRED post. */
public class PostNotEditableException extends RuntimeException {

    public PostNotEditableException(UUID postId) {
        super("Post " + postId + " cannot be modified — it is already published or expired");
    }
}
