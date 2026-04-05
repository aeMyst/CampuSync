package com.campusync.backend.features.club.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateClubRequestDto(
        @NotBlank(message = "name is required")
        String name,

        @Size(max = 16, message = "acronym must be 16 characters or fewer")
        String acronym,

        String description,

        @NotNull(message = "studentUnionId is required")
        UUID studentUnionId,

        String discordUrl,

        String instagramUrl,

        String externalUrl
) {
}
