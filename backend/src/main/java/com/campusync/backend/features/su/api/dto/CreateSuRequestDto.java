package com.campusync.backend.features.su.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateSuRequestDto(
        @NotNull(message = "universityId is required")
        UUID universityId,

        @NotBlank(message = "name is required")
        String name
) {
}
