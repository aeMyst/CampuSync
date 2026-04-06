package com.campusync.backend.features.su.api.dto;

import com.campusync.backend.common.enums.ApprovalStatus;
import java.util.UUID;

public record GetSuResponseDto(
        UUID id,
        String name,
        UUID universityId,
        ApprovalStatus status,
        String primaryEmail,
        String contactEmail,
        String discordUrl,
        String linkedinUrl,
        String instagramUrl,
        String externalUrl
) {}