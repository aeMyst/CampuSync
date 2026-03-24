package com.campusync.backend.features.post.api.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record PostPhotoResponseDto(
        UUID id,
        UUID postId,
        /** Public media proxy URL for the image. */
        String url,
        /** 0-based display order within the post. */
        int sequence,
        LocalDateTime createdAt
) {
}
