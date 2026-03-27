package com.campusync.backend.features.post.api.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record CommentResponseDto(
        UUID id,
        UUID postId,
        UUID authorId,
        String authorName,
        String authorAvatarUrl,
        UUID parentCommentId,
        String content,
        LocalDateTime createdAt
) {}
