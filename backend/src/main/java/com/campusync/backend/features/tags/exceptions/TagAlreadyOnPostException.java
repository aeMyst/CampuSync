package com.campusync.backend.features.tags.exceptions;

public class TagAlreadyOnPostException extends RuntimeException {

    public TagAlreadyOnPostException() {
        super("One or more tags are already on this post");
    }
}