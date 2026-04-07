package com.campusync.backend.features.post.api.dto;

import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostRecurrenceType;
import com.campusync.backend.features.post.persistence.PostStatus;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Read-only projection of a {@link com.campusync.backend.features.post.persistence.Post} returned
 * by all post endpoints. {@code links} is the deserialized form of the JSON array stored in the DB.
 */
public record PostResponseDto(
        UUID id,
        PostOwnerType ownerType,
        UUID ownerId,
        UUID authorId,
        String title,
        String content,
        LocalDateTime announceAt,
        PostStatus status,
        List<String> links,
        PostRecurrenceType recurrenceType,
        Integer recurrenceInterval,
        LocalDateTime recurrenceEndAt,
        UUID parentPostId,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        LocalDateTime eventDate,
        LocalDateTime eventStartAt,
        LocalDateTime eventEndAt,
        String location,
        Integer maxAttendees
) {}