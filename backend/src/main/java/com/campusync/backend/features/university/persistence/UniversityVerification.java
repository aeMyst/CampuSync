package com.campusync.backend.features.university.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;

/** Tracks pre-verification state for a university registration request. */
@Entity
@Table(name = "university_verifications")
public class UniversityVerification {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "university_name", nullable = false)
    private String universityName;

    @Column(name = "university_email", nullable = false)
    private String universityEmail;

    @Column(name = "email_domain", nullable = false)
    private String emailDomain;

    /** SHA-256 hash of the 6-digit OTP — never store plain-text. */
    @Column(name = "otp_code", nullable = false, length = 64)
    private String otpCode;

    @Column(name = "expires_at", nullable = false)
    private OffsetDateTime expiresAt;

    @Column(name = "verified", nullable = false)
    private boolean verified;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    // Carries the colour choice from the initial request form through to the
    // University row that is created on OTP verification. Stored here so that
    // the colour isn't lost if the verification session spans multiple requests.
    @Column(name = "color", nullable = false)
    private String color;

    protected UniversityVerification() {
    }

    public UniversityVerification(
            UUID id,
            String universityName,
            String universityEmail,
            String emailDomain,
            String otpCode,
            OffsetDateTime expiresAt,
            boolean verified,
            OffsetDateTime createdAt,
            String color
    ) {
        this.id = id;
        this.universityName = universityName;
        this.universityEmail = universityEmail;
        this.emailDomain = emailDomain;
        this.otpCode = otpCode;
        this.expiresAt = expiresAt;
        this.verified = verified;
        this.createdAt = createdAt;
        this.color = color;
    }

    public UUID getId() { return id; }
    public String getUniversityName() { return universityName; }
    public String getUniversityEmail() { return universityEmail; }
    public String getEmailDomain() { return emailDomain; }
    public String getOtpCode() { return otpCode; }
    public OffsetDateTime getExpiresAt() { return expiresAt; }
    public boolean isVerified() { return verified; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public String getColor() { return color; }

    public void setOtpCode(String otpCode) { this.otpCode = otpCode; }
    public void setExpiresAt(OffsetDateTime expiresAt) { this.expiresAt = expiresAt; }
    public void setVerified(boolean verified) { this.verified = verified; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
