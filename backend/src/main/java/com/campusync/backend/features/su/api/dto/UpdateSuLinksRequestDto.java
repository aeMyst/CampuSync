package com.campusync.backend.features.su.api.dto;

public record UpdateSuLinksRequestDto(
        String discordUrl,
        String linkedinUrl,
        String instagramUrl,
        String externalUrl
) {
}
