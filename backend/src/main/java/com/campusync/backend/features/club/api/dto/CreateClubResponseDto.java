package com.campusync.backend.features.club.api.dto;

import com.campusync.backend.common.enums.ApprovalStatus;
import java.util.UUID;

public record CreateClubResponseDto(
        UUID id,
        String name,
        String acronym,
        ApprovalStatus status
) {
}
