package com.campusync.backend.features.club.api.dto;

import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import java.util.UUID;

public record TransferPresidentResponseDto(
        UUID membershipId,
        UUID clubId,
        UUID userId,
        ClubMembershipRole role
) {
}
