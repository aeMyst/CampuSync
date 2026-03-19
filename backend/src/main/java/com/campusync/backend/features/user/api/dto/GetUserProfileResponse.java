package com.campusync.backend.features.user.api.dto;

import java.util.UUID;

public record GetUserProfileResponse(
        UUID userId,
        String firstName,
        String lastName,
        String email,
        String role,
        String avatarUrl
) {
}
