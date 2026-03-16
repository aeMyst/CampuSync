package com.campusync.backend.features.su.api.dto;

import com.campusync.backend.features.su.persistence.SuMembershipRole;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record AddSuMemberRequestDto(
        @NotNull UUID userId,
        @NotNull SuMembershipRole role
) {
}
