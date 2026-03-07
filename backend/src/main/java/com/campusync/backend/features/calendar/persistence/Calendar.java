package com.campusync.backend.features.calendar.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "user_calendar")
public class Calendar {

    @Id
    @Column(name = "calendar_id", nullable = false)
    private UUID calendarId;

    @Column(name = "user_id", nullable = false, unique = true)
    private UUID userId;

    protected Calendar() {
    }

    public Calendar(UUID calendarId, UUID userId) {
        this.calendarId = calendarId;
        this.userId = userId;
    }

    public UUID getCalendarId() {
        return calendarId;
    }

    public UUID getUserId() {
        return userId;
    }
}