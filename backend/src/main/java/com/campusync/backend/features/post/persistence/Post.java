package com.campusync.backend.features.post.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "posts")
public class Post {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "owner_type", nullable = false)
    private PostOwnerType ownerType;

    @Column(name = "owner_id", nullable = false)
    private UUID ownerId;

    @Column(name = "author_id", nullable = false)
    private UUID authorId;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "announce_at")
    private LocalDateTime announceAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private PostStatus status;

    /** JSON array of link strings stored as plain text. */
    @Column(name = "links", columnDefinition = "TEXT")
    private String links;

    @Enumerated(EnumType.STRING)
    @Column(name = "recurrence_type", nullable = false)
    private PostRecurrenceType recurrenceType = PostRecurrenceType.NONE;

    @Column(name = "recurrence_interval")
    private Integer recurrenceInterval;

    @Column(name = "recurrence_end_at")
    private LocalDateTime recurrenceEndAt;

    /** Links all occurrences in a recurring series back to the original post's id. */
    @Column(name = "parent_post_id")
    private UUID parentPostId;

    /** Optional date/time when the event described by this post takes place. */
    @Column(name = "event_date")
    private LocalDateTime eventDate;

    @Column(name = "event_start_at")
    private LocalDateTime eventStartAt;

    @Column(name = "event_end_at")
    private LocalDateTime eventEndAt;

    @Column(name = "location", length = 64)
    private String location;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected Post() {
    }

    public Post(
            UUID id,
            PostOwnerType ownerType,
            UUID ownerId,
            UUID authorId,
            String title,
            String content,
            LocalDateTime announceAt,
            PostStatus status,
            String links,
            PostRecurrenceType recurrenceType,
            Integer recurrenceInterval,
            LocalDateTime recurrenceEndAt,
            UUID parentPostId,
            LocalDateTime eventDate
    ) {
        this.id = id;
        this.ownerType = ownerType;
        this.ownerId = ownerId;
        this.authorId = authorId;
        this.title = title;
        this.content = content;
        this.announceAt = announceAt;
        this.status = status;
        this.links = links;
        this.recurrenceType = recurrenceType != null ? recurrenceType : PostRecurrenceType.NONE;
        this.recurrenceInterval = recurrenceInterval;
        this.recurrenceEndAt = recurrenceEndAt;
        this.parentPostId = parentPostId;
        this.eventDate = eventDate;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public UUID getId() { return id; }
    public PostOwnerType getOwnerType() { return ownerType; }
    public UUID getOwnerId() { return ownerId; }
    public UUID getAuthorId() { return authorId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public LocalDateTime getAnnounceAt() { return announceAt; }
    public void setAnnounceAt(LocalDateTime announceAt) { this.announceAt = announceAt; }
    public PostStatus getStatus() { return status; }
    public void setStatus(PostStatus status) { this.status = status; }
    public String getLinks() { return links; }
    public void setLinks(String links) { this.links = links; }
    public PostRecurrenceType getRecurrenceType() { return recurrenceType; }
    public void setRecurrenceType(PostRecurrenceType recurrenceType) { this.recurrenceType = recurrenceType; }
    public Integer getRecurrenceInterval() { return recurrenceInterval; }
    public void setRecurrenceInterval(Integer recurrenceInterval) { this.recurrenceInterval = recurrenceInterval; }
    public LocalDateTime getRecurrenceEndAt() { return recurrenceEndAt; }
    public void setRecurrenceEndAt(LocalDateTime recurrenceEndAt) { this.recurrenceEndAt = recurrenceEndAt; }
    public UUID getParentPostId() { return parentPostId; }
    public void setParentPostId(UUID parentPostId) { this.parentPostId = parentPostId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public LocalDateTime getEventDate() { return eventDate; }
    public void setEventDate(LocalDateTime eventDate) { this.eventDate = eventDate; }
    public LocalDateTime getEventStartAt() { return eventStartAt; }
    public void setEventStartAt(LocalDateTime eventStartAt) { this.eventStartAt = eventStartAt; }
    public LocalDateTime getEventEndAt() { return eventEndAt; }
    public void setEventEndAt(LocalDateTime eventEndAt) { this.eventEndAt = eventEndAt; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
}