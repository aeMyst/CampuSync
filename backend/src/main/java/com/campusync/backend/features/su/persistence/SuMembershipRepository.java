package com.campusync.backend.features.su.persistence;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SuMembershipRepository extends JpaRepository<SuMembership, UUID> {

    /** Returns the active membership for a user in a given Student Union, if any. */
    Optional<SuMembership> findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(UUID studentUnionId, UUID userId);
}
