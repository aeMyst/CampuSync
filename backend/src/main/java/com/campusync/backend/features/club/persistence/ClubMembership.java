package com.campusync.backend.features.club.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Tracks a user's membership in a Club.
 * {@code unjoinAt} is null while the membership is active; set when the user leaves or role is transferred.
 */
@Entity
@Table(name = "club_memberships")
public class ClubMembership {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "club_id", nullable = false)
    private UUID clubId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private ClubMembershipRole role;

    @Column(name = "join_at", nullable = false)
    private LocalDateTime joinAt;

    @Column(name = "unjoin_at")
    private LocalDateTime unjoinAt;

    protected ClubMembership() {
    }

    public ClubMembership(UUID id, UUID clubId, UUID userId, ClubMembershipRole role, LocalDateTime joinAt) {
        this.id = id;
        this.clubId = clubId;
        this.userId = userId;
        this.role = role;
        this.joinAt = joinAt;
        this.unjoinAt = null;
    }

    public UUID getId() {
        return id;
    }

    public UUID getClubId() {
        return clubId;
    }

    public void setClubId(UUID clubId) {
        this.clubId = clubId;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public ClubMembershipRole getRole() {
        return role;
    }

    public void setRole(ClubMembershipRole role) {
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
