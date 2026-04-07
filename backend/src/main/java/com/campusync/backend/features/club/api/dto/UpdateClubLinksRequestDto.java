package com.campusync.backend.features.club.api.dto;

public record UpdateClubLinksRequestDto(
        String discordUrl,
        String linkedinUrl,
        String instagramUrl,
        String externalUrl,
        String description
) {
}
