package com.campusync.backend.features.university.api.dto;

import com.campusync.backend.common.enums.ApprovalStatus;
import java.util.UUID;

public record MyUniversityRequestDto(
        UUID universityId,
        String universityName,
        ApprovalStatus approvalStatus,
        String denyReason,
        String color
) {
}
