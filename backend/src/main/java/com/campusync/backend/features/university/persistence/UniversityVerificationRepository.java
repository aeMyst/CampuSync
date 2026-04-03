package com.campusync.backend.features.university.persistence;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UniversityVerificationRepository extends JpaRepository<UniversityVerification, UUID> {

    /** All pending (unverified) verifications for a given email address. */
    List<UniversityVerification> findAllByUniversityEmailAndVerifiedFalse(String universityEmail);

    /** Most recent verification record for an email (used for cooldown checks). */
    Optional<UniversityVerification> findTopByUniversityEmailOrderByCreatedAtDesc(String universityEmail);
}
