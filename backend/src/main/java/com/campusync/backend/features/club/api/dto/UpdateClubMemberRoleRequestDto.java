package com.campusync.backend.features.club.api.dto;

import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import jakarta.validation.constraints.NotNull;

public record UpdateClubMemberRoleRequestDto(
        @NotNull(message = "role is required")
        ClubMembershipRole role
) {}