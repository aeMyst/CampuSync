package com.campusync.backend.features.user.api.dto;

import java.util.List;

/** Response payload for {@code GET /api/users/me/memberships}. */
public record UserMembershipsResponse(
        List<ClubMembershipEntry> clubMemberships,
        List<SuMembershipEntry> suMemberships
) {
}
