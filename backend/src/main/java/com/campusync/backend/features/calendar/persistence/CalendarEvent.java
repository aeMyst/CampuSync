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
        indexes = {
                @Index(name = "idx_user_calendar_event_calendar_start", columnList = "calendar_id,start_at"),
                @Index(name = "idx_user_calendar_event_calendar_uid", columnList = "calendar_id,external_uid"),
                @Index(name = "idx_user_calendar_event_recurrence_group", columnList = "calendar_id,recurrence_group_id")
        }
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

    @Column(name = "description", length = 4000)
    private String description;

    @Column(name = "external_uid")
    private String externalUid;

    @Column(name = "source_type", nullable = false)
    private String sourceType;

    @Column(name = "post_id")
    private UUID postId;

    @Column(name = "is_recurring", nullable = false)
    private boolean recurring;

    @Column(name = "recurrence_group_id")
    private String recurrenceGroupId;

    @Column(name = "rrule", length = 1000)
    private String rrule;

    @Column(name = "color", length = 32)
    private String color;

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
            String description,
            String externalUid,
            String sourceType,
            boolean recurring,
            String recurrenceGroupId,
            String rrule,
            OffsetDateTime startAt,
            OffsetDateTime endAt
    ) {
        this.eventId = eventId;
        this.calendar = calendar;
        this.title = title;
        this.location = location;
        this.description = description;
        this.externalUid = externalUid;
        this.sourceType = sourceType;
        this.recurring = recurring;
        this.recurrenceGroupId = recurrenceGroupId;
        this.rrule = rrule;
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getExternalUid() {
        return externalUid;
    }

    public void setExternalUid(String externalUid) {
        this.externalUid = externalUid;
    }

    public String getSourceType() {
        return sourceType;
    }

    public void setSourceType(String sourceType) {
        this.sourceType = sourceType;
    }

    public UUID getPostId() {
        return postId;
    }

    public void setPostId(UUID postId) {
        this.postId = postId;
    }

    public boolean isRecurring() {
        return recurring;
    }

    public void setRecurring(boolean recurring) {
        this.recurring = recurring;
    }

    public String getRecurrenceGroupId() {
        return recurrenceGroupId;
    }

    public void setRecurrenceGroupId(String recurrenceGroupId) {
        this.recurrenceGroupId = recurrenceGroupId;
    }

    public String getRrule() {
        return rrule;
    }

    public void setRrule(String rrule) {
        this.rrule = rrule;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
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