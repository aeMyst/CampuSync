package com.campusync.backend.features.club.api.dto;

import java.util.List;

public record ClubFollowersResponseDto(
        List<ClubMemberResponseDto> members,
        int followerCount
) {
}
