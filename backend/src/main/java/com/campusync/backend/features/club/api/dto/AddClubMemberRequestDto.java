package com.campusync.backend.features.club.api.dto;

import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record AddClubMemberRequestDto(
        @NotNull(message = "userId is required")
        UUID userId,

        @NotNull(message = "role is required")
        ClubMembershipRole role
) {
}
