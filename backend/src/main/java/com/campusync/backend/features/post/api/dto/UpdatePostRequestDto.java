package com.campusync.backend.features.post.api.dto;

import com.campusync.backend.features.post.persistence.PostRecurrenceType;
import com.campusync.backend.features.post.persistence.PostStatus;
import java.time.LocalDateTime;
import java.util.List;

/** All fields are nullable — only non-null fields are applied. */
public record UpdatePostRequestDto(
        String title,
        String content,
        LocalDateTime announceAt,
        List<String> links,
        PostStatus status,
        PostRecurrenceType recurrenceType,
        Integer recurrenceInterval,
        LocalDateTime recurrenceEndAt,
        /** Optional legacy single date/time of the event this post announces. Omit to leave unchanged. */
        LocalDateTime eventDate,
        /** Start date/time of the event — used by the global calendar. Omit to leave unchanged. */
        LocalDateTime eventStartAt,
        /** End date/time of the event — used by the global calendar. Omit to leave unchanged. */
        LocalDateTime eventEndAt,
        /** Optional location of the event. Omit to leave unchanged. */
        String location
) {}