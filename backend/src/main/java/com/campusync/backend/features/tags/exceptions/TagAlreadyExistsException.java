package com.campusync.backend.features.tags.exceptions;

public class TagAlreadyExistsException extends RuntimeException {

    public TagAlreadyExistsException(String slug) {
        super("A tag with slug '" + slug + "' already exists");
    }
}
