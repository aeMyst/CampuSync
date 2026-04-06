package com.campusync.backend.features.club.api.dto;

import com.campusync.backend.common.enums.ApprovalStatus;
import java.util.UUID;

public record ClubResponseDto(
        UUID id,
        String name,
        String acronym,
        String description,
        UUID studentUnionId,
        ApprovalStatus status,
        UUID requestedUserId,
        String denyReason,
        String discordUrl,
        String linkedinUrl,
        String instagramUrl,
        String externalUrl,
        String logoUrl,
        String bannerUrl
) {
}
