package com.campusync.backend.features.post.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddReactionRequestDto(
        @NotBlank @Size(max = 64) String emoji
) {
}
