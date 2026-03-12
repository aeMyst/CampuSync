package com.campusync.backend.features.club.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateClubRequestDto(
        @NotBlank(message = "name is required")
        String name,

        String description,

        @NotNull(message = "studentUnionId is required")
        UUID studentUnionId
) {
}
