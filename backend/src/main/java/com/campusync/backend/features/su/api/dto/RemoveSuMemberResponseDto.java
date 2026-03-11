package com.campusync.backend.features.su.api.dto;

import java.util.UUID;

public record RemoveSuMemberResponseDto(
        UUID studentUnionId,
        UUID userId
) {
}
