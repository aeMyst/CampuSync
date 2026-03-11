package com.campusync.backend.features.club.api.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record TransferPresidentRequestDto(
        @NotNull(message = "newPresidentUserId is required")
        UUID newPresidentUserId
) {
}
