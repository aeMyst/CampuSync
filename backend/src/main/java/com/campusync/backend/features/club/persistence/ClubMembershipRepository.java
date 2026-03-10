package com.campusync.backend.features.club.persistence;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Data access for {@link ClubMembership} entities. */
public interface ClubMembershipRepository extends JpaRepository<ClubMembership, UUID> {

    /** Returns the active (not yet left) membership for a specific user in a club, if any. */
    Optional<ClubMembership> findByClubIdAndUserIdAndUnjoinAtIsNull(UUID clubId, UUID userId);

    /** Returns all active members in a club holding the specified role. */
    List<ClubMembership> findByClubIdAndRoleAndUnjoinAtIsNull(UUID clubId, ClubMembershipRole role);
}
