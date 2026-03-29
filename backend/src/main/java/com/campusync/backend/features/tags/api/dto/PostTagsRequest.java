package com.campusync.backend.features.tags.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record PostTagsRequest(
        @NotEmpty(message = "At least one slug is required")
        List<@NotBlank(message = "Slug must not be blank") String> slugs
) {}
