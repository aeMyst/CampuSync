package com.campusync.backend.features.post.api.dto;

import com.campusync.backend.features.post.persistence.PostRecurrenceType;
import com.campusync.backend.features.post.persistence.PostStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Payload for creating a new post.
 *
 * <p>When {@code recurrenceType} is not {@code NONE}, {@code announceAt} must be provided so the
 * scheduler knows when to publish the first occurrence. {@code recurrenceInterval} defaults to 1
 * if omitted.
 */
public record CreatePostRequestDto(
        @NotBlank String title,
        @NotBlank String content,
        LocalDateTime announceAt,
        List<String> links,
        @NotNull PostStatus status,
        PostRecurrenceType recurrenceType,
        Integer recurrenceInterval,
        LocalDateTime recurrenceEndAt,
        /** Optional legacy single date/time of the event this post announces. */
        LocalDateTime eventDate,
        /** Start date/time of the event — used by the global calendar. */
        LocalDateTime eventStartAt,
        /** End date/time of the event — used by the global calendar. */
        LocalDateTime eventEndAt,
        /** Optional location of the event. */
        String location
) {}