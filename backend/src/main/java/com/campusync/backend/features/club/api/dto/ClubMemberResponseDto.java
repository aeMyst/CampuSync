package com.campusync.backend.features.club.api.dto;

import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import java.util.UUID;

public record ClubMemberResponseDto(
        UUID userId,
        String firstName,
        String lastName,
        String email,
        String avatarUrl,
        ClubMembershipRole role
) {}
