package com.campusync.backend.features.calendar.api.dto;

import com.campusync.backend.features.post.persistence.PostOwnerType;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * A read-only projection of a published post that has event dates,
 * returned by the global calendar endpoint.
 */
public record GlobalCalendarEventDto(
        UUID postId,
        UUID ownerId,
        PostOwnerType ownerType,
        String ownerName,
        String title,
        String content,
        String location,
        LocalDateTime eventStartAt,
        LocalDateTime eventEndAt
) {}
