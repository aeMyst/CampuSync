package com.campusync.backend.features.calendar.exceptions;

import java.time.OffsetDateTime;

public class InvalidEventTimeRangeException extends RuntimeException {
    public InvalidEventTimeRangeException(OffsetDateTime startAt, OffsetDateTime endAt) {
        super("Invalid time range: endAt must be after startAt (startAt=" + startAt + ", endAt=" + endAt + ")");
    }
}