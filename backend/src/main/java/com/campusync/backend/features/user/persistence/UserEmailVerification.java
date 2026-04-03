package com.campusync.backend.features.user.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;

/** Tracks OTP state for a user's registration email verification. */
@Entity
@Table(name = "user_email_verifications")
public class UserEmailVerification {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "email", nullable = false)
    private String email;

    /** SHA-256 hex hash of the 6-digit OTP — never store plain-text. */
    @Column(name = "otp_code", nullable = false, length = 64)
    private String otpCode;

    @Column(name = "expires_at", nullable = false)
    private OffsetDateTime expiresAt;

    @Column(name = "verified", nullable = false)
    private boolean verified;

    /**
     * Timestamp of when this row was created or last refreshed by a resend.
     * Serves a dual purpose: it is both the record creation time and the cooldown
     * cursor — resending a code resets this value to "now", which restarts the 60-second window.
     */
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    protected UserEmailVerification() {}

    public UserEmailVerification(
            UUID id,
            UUID userId,
            String email,
            String otpCode,
            OffsetDateTime expiresAt,
            boolean verified,
            OffsetDateTime createdAt
    ) {
        this.id = id;
        this.userId = userId;
        this.email = email;
        this.otpCode = otpCode;
        this.expiresAt = expiresAt;
        this.verified = verified;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public UUID getUserId() { return userId; }
    public String getEmail() { return email; }
    public String getOtpCode() { return otpCode; }
    public OffsetDateTime getExpiresAt() { return expiresAt; }
    public boolean isVerified() { return verified; }
    public OffsetDateTime getCreatedAt() { return createdAt; }

    public void setOtpCode(String otpCode) { this.otpCode = otpCode; }
    public void setExpiresAt(OffsetDateTime expiresAt) { this.expiresAt = expiresAt; }
    public void setVerified(boolean verified) { this.verified = verified; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
