package com.campusync.backend.features.calendar.api.dto;

import java.time.OffsetDateTime;

public record UpdateEventRequest(
        String title,
        String location,
        OffsetDateTime startAt,
        OffsetDateTime endAt
) {}