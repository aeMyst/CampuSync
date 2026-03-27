package com.campusync.backend.features.tags.api.dto;

import java.util.List;

public record PostTagsResponse(String message, List<TagResponse> tags) {}
