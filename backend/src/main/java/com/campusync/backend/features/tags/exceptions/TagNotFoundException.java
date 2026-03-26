package com.campusync.backend.features.tags.exceptions;

import java.util.List;

public class TagNotFoundException extends RuntimeException {

    public TagNotFoundException(List<String> missingSlugs) {
        super("Unknown tag slugs: " + missingSlugs);
    }

    public TagNotFoundException(String slug) {
        super("Unknown tag slug: " + slug);
    }
}
