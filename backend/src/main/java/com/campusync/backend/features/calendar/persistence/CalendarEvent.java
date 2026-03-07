package com.campusync.backend.features.calendar.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "user_calendar_event",
        indexes = @Index(name = "idx_calendar_event_calendar_start", columnList = "calendar_id,start_at")
)
public class CalendarEvent {

    @Id
    @Column(name = "event_id", nullable = false)
    private UUID eventId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "calendar_id", nullable = false)
    private Calendar calendar;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "location")
    private String location;

    @Column(name = "start_at", nullable = false)
    private OffsetDateTime startAt;

    @Column(name = "end_at", nullable = false)
    private OffsetDateTime endAt;

    protected CalendarEvent() {
    }

    public CalendarEvent(
            UUID eventId,
            Calendar calendar,
            String title,
            String location,
            OffsetDateTime startAt,
            OffsetDateTime endAt
    ) {
        this.eventId = eventId;
        this.calendar = calendar;
        this.title = title;
        this.location = location;
        this.startAt = startAt;
        this.endAt = endAt;
    }

    public UUID getEventId() {
        return eventId;
    }

    public Calendar getCalendar() {
        return calendar;
    }

    public void setCalendar(Calendar calendar) {
        this.calendar = calendar;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public OffsetDateTime getStartAt() {
        return startAt;
    }

    public void setStartAt(OffsetDateTime startAt) {
        this.startAt = startAt;
    }

    public OffsetDateTime getEndAt() {
        return endAt;
    }

    public void setEndAt(OffsetDateTime endAt) {
        this.endAt = endAt;
    }
}