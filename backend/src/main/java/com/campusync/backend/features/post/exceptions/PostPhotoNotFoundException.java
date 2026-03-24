package com.campusync.backend.features.post.exceptions;

import java.util.UUID;

/** Thrown when a requested photo does not exist, either as an independent record or as part of a post. */
public class PostPhotoNotFoundException extends RuntimeException {

    public PostPhotoNotFoundException(UUID photoId) {
        super("Post photo not found: " + photoId);
    }
}
