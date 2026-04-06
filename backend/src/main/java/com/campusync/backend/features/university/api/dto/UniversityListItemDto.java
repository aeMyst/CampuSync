package com.campusync.backend.features.university.api.dto;

import com.campusync.backend.common.enums.ApprovalStatus;
import java.util.UUID;

public record UniversityListItemDto(
        UUID id,
        String universityName,
        String emailDomain,
        ApprovalStatus approvalStatus,
        UUID requestedUserId,
        String requestedUserEmail,
        UUID approvedBy,
        String denyReason,
        String color,
        String requestedAt
) {
}
