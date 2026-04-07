package com.campusync.backend.features.su.api.dto;

import java.util.UUID;

public record SuResponseDto(
        UUID id,
        String name,
        UUID universityId,
        String status,
        String primaryEmail,
        String contactEmail,
        String discordUrl,
        String linkedinUrl,
        String instagramUrl,
        String externalUrl
) {
}
