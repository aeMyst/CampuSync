package com.campusync.backend.features.su.api.dto;

import com.campusync.backend.features.su.persistence.SuMembershipRole;
import java.util.UUID;

public record AddSuMemberResponseDto(
        UUID studentUnionId,
        UUID userId,
        SuMembershipRole role
) {
}
