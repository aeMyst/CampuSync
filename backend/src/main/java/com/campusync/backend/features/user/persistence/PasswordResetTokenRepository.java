package com.campusync.backend.features.user.persistence;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, UUID> {

    /**
     * Looks up a valid token by its stored hash. All three predicates must pass:
     * the hash matches, the token has not been consumed ({@code used = false}),
     * and the expiry timestamp is strictly in the future.
     *
     * <p>Combining all conditions in a single query avoids TOCTOU races — a
     * token cannot slip through a separate expiry check between two queries.
     */
    Optional<PasswordResetToken> findByTokenHashAndUsedFalseAndExpiresAtAfter(String tokenHash, Instant now);

    /**
     * Purges all tokens belonging to a user before issuing a new one.
     * This enforces the "only one outstanding reset at a time" policy and
     * prevents stale links from remaining clickable after a fresh request.
     */
    void deleteAllByUserId(UUID userId);
}
