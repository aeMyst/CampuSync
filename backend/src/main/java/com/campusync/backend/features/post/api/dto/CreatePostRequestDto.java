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
        /** Only DRAFT or SCHEDULED are accepted on creation. */
        @NotNull PostStatus status,
        PostRecurrenceType recurrenceType,
        /** How many units of {@code recurrenceType} between occurrences. Must be ≥ 1 if supplied. */
        Integer recurrenceInterval,
        /** The scheduler will not spawn new occurrences after this date. */
        LocalDateTime recurrenceEndAt,
        /** Optional date/time of the event this post announces. */
        LocalDateTime eventDate
) {
}
