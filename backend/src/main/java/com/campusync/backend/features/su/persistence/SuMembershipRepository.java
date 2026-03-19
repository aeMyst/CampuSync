package com.campusync.backend.features.su.persistence;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SuMembershipRepository extends JpaRepository<SuMembership, UUID> {

    /** Returns the active membership for a user in a given Student Union, if any. */
    Optional<SuMembership> findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(UUID studentUnionId, UUID userId);

    /** Returns all active members in an SU holding the specified role. */
    List<SuMembership> findByStudentUnionIdAndRoleAndUnjoinAtIsNull(UUID studentUnionId, SuMembershipRole role);

    /** Returns {@code true} if an active membership exists for the given user in the given SU. */
    boolean existsByStudentUnionIdAndUserIdAndUnjoinAtIsNull(UUID studentUnionId, UUID userId);

    /** Returns all active SU memberships for a given user across all student unions. */
    List<SuMembership> findByUserIdAndUnjoinAtIsNull(UUID userId);
}
