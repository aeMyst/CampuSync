package com.campusync.backend.features.club.api.dto;

import com.campusync.backend.common.enums.ApprovalStatus;
import java.util.UUID;

public record ApproveClubResponseDto(
        UUID id,
        String name,
        UUID studentUnionId,
        ApprovalStatus status
) {
}
