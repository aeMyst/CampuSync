package com.campusync.backend.features.calendar.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.OffsetDateTime;

public record CreateEventRequest(
        @NotBlank String title,
        String location,
        String description,
        @NotNull OffsetDateTime startAt,
        @NotNull OffsetDateTime endAt,
        String color,
        boolean isRecurring,
        String rrule
) {}