package com.campusync.backend.features.su.api.dto;

import com.campusync.backend.common.enums.ApprovalStatus;
import java.util.UUID;

public record UpdateSuLinksResponseDto(
        UUID id,
        String name,
        UUID universityId,
        ApprovalStatus status,
        String discordUrl,
        String linkedinUrl,
        String instagramUrl,
        String externalUrl
) {
}
