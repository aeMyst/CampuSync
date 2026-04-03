package com.campusync.backend.features.calendar.api.dto;

import java.time.OffsetDateTime;

public record UpdateEventRequest(
        String title,
        String location,
        String description,
        OffsetDateTime startAt,
        OffsetDateTime endAt,
        String color
) {}