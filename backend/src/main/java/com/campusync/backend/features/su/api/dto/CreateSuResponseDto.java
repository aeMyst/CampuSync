package com.campusync.backend.features.su.api.dto;

import java.util.UUID;

public record CreateSuResponseDto(
        UUID id,
        String name,
        UUID universityId
) {
}
