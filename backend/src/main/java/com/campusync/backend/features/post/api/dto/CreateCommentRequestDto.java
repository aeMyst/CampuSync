package com.campusync.backend.features.post.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateCommentRequestDto(
        @NotBlank @Size(max = 2000) String content,
        UUID parentCommentId
) {}
