package com.campusync.backend.features.user.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * Represents a single-use, time-limited password reset token.
 *
 * <p>The raw token is a UUID string sent to the user via email. Only the SHA-256
 * hex digest is persisted here — if this table is ever leaked, tokens cannot be
 * replayed without the plaintext value the user received.
 *
 * <p>A token becomes invalid if any of these conditions are true:
 * <ul>
 *   <li>{@code used} is {@code true} — already consumed by a successful reset</li>
 *   <li>{@code expiresAt} is in the past — the 15-minute window has elapsed</li>
 * </ul>
 * Invalidation is enforced at the query level in {@link PasswordResetTokenRepository},
 * so no application-layer expiry checks are needed in the service.
 */
@Entity
@Table(name = "password_reset_tokens")
public class PasswordResetToken {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    /** SHA-256 hex hash of the raw token — never store plain-text. */
    @Column(name = "token_hash", nullable = false, length = 64)
    private String tokenHash;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    /**
     * Flipped to {@code true} immediately when a reset is consumed, before the
     * password is updated. This ensures the token cannot be reused even if the
     * password update itself is retried (within the same transaction it will be
     * consistent; across retries the token is already marked used).
     */
    @Column(name = "used", nullable = false)
    private boolean used;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected PasswordResetToken() {}

    public PasswordResetToken(UUID id, UUID userId, String tokenHash, Instant expiresAt, boolean used, Instant createdAt) {
        this.id = id;
        this.userId = userId;
        this.tokenHash = tokenHash;
        this.expiresAt = expiresAt;
        this.used = used;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public UUID getUserId() { return userId; }
    public String getTokenHash() { return tokenHash; }
    public Instant getExpiresAt() { return expiresAt; }
    public boolean isUsed() { return used; }
    public Instant getCreatedAt() { return createdAt; }

    public void setUsed(boolean used) { this.used = used; }
}
