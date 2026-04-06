package com.campusync.backend.features.search.application;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.club.api.dto.ClubResponseDto;
import com.campusync.backend.features.club.persistence.Club;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.club.persistence.ClubTagRepository;
import com.campusync.backend.features.post.application.PostMapper;
import com.campusync.backend.features.post.api.dto.PostResponseDto;
import com.campusync.backend.features.post.persistence.Post;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.post.persistence.PostStatus;
import com.campusync.backend.features.search.api.dto.SearchResultDto;
import com.campusync.backend.features.tags.persistence.PostTagRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SearchService {

    private final ClubRepository clubRepository;
    private final ClubTagRepository clubTagRepository;
    private final PostRepository postRepository;
    private final PostTagRepository postTagRepository;

    public SearchService(
            ClubRepository clubRepository,
            ClubTagRepository clubTagRepository,
            PostRepository postRepository,
            PostTagRepository postTagRepository
    ) {
        this.clubRepository = clubRepository;
        this.clubTagRepository = clubTagRepository;
        this.postRepository = postRepository;
        this.postTagRepository = postTagRepository;
    }

    @Transactional(readOnly = true)
    public SearchResultDto search(String q) {
        if (q == null || q.isBlank()) {
            return new SearchResultDto(List.of(), List.of());
        }

        String trimmed = q.trim();

        // Clubs
        // Use a map keyed by club ID to deduplicate across name + tag matches
        Map<UUID, ClubResponseDto> clubMap = new LinkedHashMap<>();

        // 1. Match by name / acronym / description
        clubRepository.searchApproved(trimmed)
                .forEach(c -> clubMap.put(c.getId(), toClubDto(c)));

        // 2. Match by tag — find clubs whose tags match the query
        clubTagRepository.findByTagNameOrSlugContaining(trimmed)
                .stream()
                .map(ct -> clubRepository.findById(ct.getClubId()).orElse(null))
                .filter(c -> c != null && c.getStatus() == ApprovalStatus.APPROVED)
                .forEach(c -> clubMap.putIfAbsent(c.getId(), toClubDto(c)));

        // Posts
        Map<UUID, PostResponseDto> postMap = new LinkedHashMap<>();

        // 1. Match by title / content
        postRepository.searchPublished(trimmed)
                .forEach(p -> postMap.put(p.getId(), PostMapper.toDto(p)));

        // 2. Match by tag — find posts whose tags match the query
        postTagRepository.findByTagNameOrSlugContaining(trimmed)
                .stream()
                .map(pt -> postRepository.findById(pt.getPostId()).orElse(null))
                .filter(p -> p != null && p.getStatus() == PostStatus.PUBLISHED)
                .forEach(p -> postMap.putIfAbsent(p.getId(), PostMapper.toDto(p)));

        return new SearchResultDto(
                List.copyOf(clubMap.values()),
                List.copyOf(postMap.values())
        );
    }

    private ClubResponseDto toClubDto(Club c) {
        return new ClubResponseDto(
                c.getId(),
                c.getName(),
                c.getAcronym(),
                c.getDescription(),
                c.getStudentUnionId(),
                c.getStatus(),
                c.getRequestedUserId(),
                c.getDenyReason(),
                c.getDiscordUrl(),
                c.getLinkedinUrl(),
                c.getInstagramUrl(),
                c.getExternalUrl(),
                c.getLogoUrl(),
                c.getBannerUrl()
        );
    }
}