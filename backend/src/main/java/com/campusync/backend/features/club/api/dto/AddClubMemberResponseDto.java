package com.campusync.backend.features.club.api.dto;

import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import java.util.UUID;

public record AddClubMemberResponseDto(
        UUID clubId,
        UUID userId,
        ClubMembershipRole role
) {
}
