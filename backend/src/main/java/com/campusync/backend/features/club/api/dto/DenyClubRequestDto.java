package com.campusync.backend.features.club.api.dto;

import jakarta.validation.constraints.NotBlank;

public record DenyClubRequestDto(
        @NotBlank(message = "reason must not be blank")
        String reason
) {
}
