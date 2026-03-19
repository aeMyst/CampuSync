package com.campusync.backend.features.user.api.dto;

import java.util.UUID;

public record UpdateProfileResponse(
        UUID userId,
        String firstName,
        String lastName,
        String email,
        String role,
        String avatarUrl
) {
}
