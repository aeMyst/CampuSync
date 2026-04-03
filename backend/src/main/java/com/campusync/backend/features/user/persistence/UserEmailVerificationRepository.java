package com.campusync.backend.features.user.persistence;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserEmailVerificationRepository extends JpaRepository<UserEmailVerification, UUID> {

    /** All pending (unverified) verifications for a given user. */
    List<UserEmailVerification> findAllByUserIdAndVerifiedFalse(UUID userId);

    /** Most recent verification record for a user (used for cooldown checks). */
    Optional<UserEmailVerification> findTopByUserIdOrderByCreatedAtDesc(UUID userId);
}
