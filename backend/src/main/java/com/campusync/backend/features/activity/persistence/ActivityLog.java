package com.campusync.backend.features.activity.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "activity_log")
public class ActivityLog {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "activity_type", nullable = false, length = 50)
    private ActivityType activityType;

    @Column(name = "actor_user_id")
    private UUID actorUserId;

    @Column(name = "actor_name", nullable = false, length = 511)
    private String actorName;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @Column(name = "target_name", nullable = false, length = 255)
    private String targetName;

    @Column(name = "university_id")
    private UUID universityId;

    @Column(name = "university_name", length = 255)
    private String universityName;

    @Column(name = "occurred_at", nullable = false)
    private OffsetDateTime occurredAt;

    protected ActivityLog() {
    }

    public ActivityLog(UUID id, ActivityType activityType, UUID actorUserId, String actorName,
                       UUID targetId, String targetName, UUID universityId, String universityName,
                       OffsetDateTime occurredAt) {
        this.id = id;
        this.activityType = activityType;
        this.actorUserId = actorUserId;
        this.actorName = actorName;
        this.targetId = targetId;
        this.targetName = targetName;
        this.universityId = universityId;
        this.universityName = universityName;
        this.occurredAt = occurredAt;
    }

    public UUID getId() { return id; }
    public ActivityType getActivityType() { return activityType; }
    public UUID getActorUserId() { return actorUserId; }
    public String getActorName() { return actorName; }
    public UUID getTargetId() { return targetId; }
    public String getTargetName() { return targetName; }
    public UUID getUniversityId() { return universityId; }
    public String getUniversityName() { return universityName; }
    public OffsetDateTime getOccurredAt() { return occurredAt; }
}
