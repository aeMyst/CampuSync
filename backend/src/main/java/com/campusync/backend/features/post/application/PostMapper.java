package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.api.dto.PostResponseDto;
import com.campusync.backend.features.post.persistence.Post;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Collections;
import java.util.List;

/** Converts a {@link Post} entity to a {@link PostResponseDto}. */
public final class PostMapper {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private PostMapper() {
    }

    public static PostResponseDto toDto(Post post) {
        List<String> links = deserializeLinks(post.getLinks());
        return new PostResponseDto(
                post.getId(),
                post.getOwnerType(),
                post.getOwnerId(),
                post.getAuthorId(),
                post.getTitle(),
                post.getContent(),
                post.getAnnounceAt(),
                post.getStatus(),
                links,
                post.getRecurrenceType(),
                post.getRecurrenceInterval(),
                post.getRecurrenceEndAt(),
                post.getParentPostId(),
                post.getCreatedAt(),
                post.getUpdatedAt(),
                post.getEventDate(),
                post.getEventStartAt(),
                post.getEventEndAt(),
                post.getLocation(),
                post.getMaxAttendees()
        );
    }

    static String serializeLinks(List<String> links) {
        if (links == null || links.isEmpty()) {
            return null;
        }
        try {
            return MAPPER.writeValueAsString(links);
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid links format", e);
        }
    }

    private static List<String> deserializeLinks(String linksJson) {
        if (linksJson == null || linksJson.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return MAPPER.readValue(linksJson, new TypeReference<>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}
