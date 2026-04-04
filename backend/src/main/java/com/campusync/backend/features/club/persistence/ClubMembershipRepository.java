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

    /** Returns {@code true} if an active membership exists for the given user in the given club. */
    boolean existsByClubIdAndUserIdAndUnjoinAtIsNull(UUID clubId, UUID userId);

    /** Returns all active club memberships for a given user across all clubs. */
    List<ClubMembership> findByUserIdAndUnjoinAtIsNull(UUID userId);

    /** Returns all active members of a club regardless of role. */
    List<ClubMembership> findByClubIdAndUnjoinAtIsNull(UUID clubId);
}
