package com.campusync.backend.features.calendar.api.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record GetEventResponse(
        UUID eventId,
        UUID calendarId,
        String title,
        String location,
        String description,
        String color,
        OffsetDateTime startAt,
        OffsetDateTime endAt,
        boolean isRecurring,
        String recurrenceGroupId
) {}