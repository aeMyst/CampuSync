package com.campusync.backend.features.university.persistence;

import com.campusync.backend.common.enums.ApprovalStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Represents a university registration request and its approval lifecycle.
 * {@code requestedUserId} is the user who submitted the registration;
 * they become SU_PRESIDENT of the auto-created Student Union upon approval.
 */
@Entity
@Table(name = "universities")
public class University {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "university_name", nullable = false)
    private String universityName;

    @Enumerated(EnumType.STRING)
    @Column(name = "approval_status", nullable = false)
    private ApprovalStatus approvalStatus;

    @Column(name = "approved_by")
    private UUID approvedBy;

    @Column(name = "deny_reason", columnDefinition = "TEXT")
    private String denyReason;

    @Column(name = "email_domain", nullable = false)
    private String emailDomain;

    @Column(name = "requested_user_id", nullable = false)
    private UUID requestedUserId;

    // CSS hex colour chosen by the university during registration and editable
    // by admins afterward. Stored as e.g. "#3348FF" — 7 characters including '#'.
    // Served to clients so they can theme the UI with the university's brand colour.
    @Column(name = "color", nullable = false)
    private String color;

    @Column(name = "requested_at", nullable = false)
    private OffsetDateTime requestedAt;

    protected University() {
    }

    public University(UUID id, String universityName, ApprovalStatus approvalStatus, UUID approvedBy, String denyReason, String emailDomain, UUID requestedUserId, String color, OffsetDateTime requestedAt) {
        this.id = id;
        this.universityName = universityName;
        this.approvalStatus = approvalStatus;
        this.approvedBy = approvedBy;
        this.denyReason = denyReason;
        this.emailDomain = emailDomain;
        this.requestedUserId = requestedUserId;
        this.color = color;
        this.requestedAt = requestedAt;
    }

    public UUID getId() {
        return id;
    }

    public String getUniversityName() {
        return universityName;
    }

    public void setUniversityName(String universityName) {
        this.universityName = universityName;
    }

    public ApprovalStatus getApprovalStatus() {
        return approvalStatus;
    }

    public void setApprovalStatus(ApprovalStatus approvalStatus) {
        this.approvalStatus = approvalStatus;
    }

    public UUID getApprovedBy() {
        return approvedBy;
    }

    public void setApprovedBy(UUID approvedBy) {
        this.approvedBy = approvedBy;
    }

    public String getDenyReason() {
        return denyReason;
    }

    public void setDenyReason(String denyReason) {
        this.denyReason = denyReason;
    }

    public String getEmailDomain() {
        return emailDomain;
    }

    public void setEmailDomain(String emailDomain) {
        this.emailDomain = emailDomain;
    }

    public UUID getRequestedUserId() {
        return requestedUserId;
    }

    public void setRequestedUserId(UUID requestedUserId) {
        this.requestedUserId = requestedUserId;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public OffsetDateTime getRequestedAt() {
        return requestedAt;
    }

    public void setRequestedAt(OffsetDateTime requestedAt) {
        this.requestedAt = requestedAt;
    }
}
