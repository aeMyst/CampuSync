package com.campusync.backend.features.su.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Tracks a user's membership in a Student Union.
 * {@code unjoinAt} is null while the membership is active; set when the user leaves.
 */
@Entity
@Table(name = "student_unions_memberships")
public class SuMembership {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "student_union_id", nullable = false)
    private UUID studentUnionId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private SuMembershipRole role;

    @Column(name = "join_at", nullable = false)
    private LocalDateTime joinAt;

    @Column(name = "unjoin_at")
    private LocalDateTime unjoinAt;

    protected SuMembership() {
    }

    public SuMembership(UUID id, UUID studentUnionId, UUID userId, SuMembershipRole role, LocalDateTime joinAt) {
        this.id = id;
        this.studentUnionId = studentUnionId;
        this.userId = userId;
        this.role = role;
        this.joinAt = joinAt;
        this.unjoinAt = null;
    }

    public UUID getId() {
        return id;
    }

    public UUID getStudentUnionId() {
        return studentUnionId;
    }

    public void setStudentUnionId(UUID studentUnionId) {
        this.studentUnionId = studentUnionId;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public SuMembershipRole getRole() {
        return role;
    }

    public void setRole(SuMembershipRole role) {
        this.role = role;
    }

    public LocalDateTime getJoinAt() {
        return joinAt;
    }

    public void setJoinAt(LocalDateTime joinAt) {
        this.joinAt = joinAt;
    }

    public LocalDateTime getUnjoinAt() {
        return unjoinAt;
    }

    public void setUnjoinAt(LocalDateTime unjoinAt) {
        this.unjoinAt = unjoinAt;
    }
}
