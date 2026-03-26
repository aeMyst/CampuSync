package com.campusync.backend.features.tags.api.dto;

import com.campusync.backend.features.tags.persistence.Tag;

import java.util.UUID;

public record TagResponse(UUID id, String name, String slug) {

    public static TagResponse from(Tag tag) {
        return new TagResponse(tag.getId(), tag.getName(), tag.getSlug());
    }
}
