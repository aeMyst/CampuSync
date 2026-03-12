package com.campusync.backend.features.club.api.dto;

import java.util.UUID;

public record RemoveClubMemberResponseDto(
        UUID clubId,
        UUID userId
) {
}
