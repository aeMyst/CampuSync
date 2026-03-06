package com.campusync.backend.features.calendar.api.dto;

import java.time.OffsetDateTime;

public record CreateEventResponse(
        java.util.UUID eventId,
        java.util.UUID calendarId,
        String title,
        String location,
        OffsetDateTime startAt,
        OffsetDateTime endAt
) {}