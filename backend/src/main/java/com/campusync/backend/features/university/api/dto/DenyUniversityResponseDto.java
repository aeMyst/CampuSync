package com.campusync.backend.features.university.api.dto;

import com.campusync.backend.features.university.persistence.ApprovalStatus;
import java.util.UUID;

public record DenyUniversityResponseDto(
        UUID id,
        String universityName,
        String emailDomain,
        ApprovalStatus approvalStatus,
        UUID requestedUserId,
        UUID approvedBy,
        String denyReason
) {
}
