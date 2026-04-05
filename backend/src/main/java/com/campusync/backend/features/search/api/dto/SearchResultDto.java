package com.campusync.backend.features.search.api.dto;

import com.campusync.backend.features.club.api.dto.ClubResponseDto;
import com.campusync.backend.features.post.api.dto.PostResponseDto;
import java.util.List;

public record SearchResultDto(
        List<ClubResponseDto> clubs,
        List<PostResponseDto> posts
) {}