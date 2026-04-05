package com.campusync.backend.features.post.application;

import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.post.api.dto.PostResponseDto;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.post.persistence.PostStatus;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Returns a merged, time-sorted feed of published posts from all clubs
 * the authenticated user is an active member of.
 */
@Service
public class GetFeedService {

    private final UserRepository userRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final PostRepository postRepository;

    public GetFeedService(
            UserRepository userRepository,
            ClubMembershipRepository clubMembershipRepository,
            PostRepository postRepository
    ) {
        this.userRepository = userRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.postRepository = postRepository;
    }

    @Transactional(readOnly = true)
    public List<PostResponseDto> getFeed(String email) {
        var user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));

        List<UUID> clubIds = clubMembershipRepository
                .findByUserIdAndUnjoinAtIsNull(user.getUserId())
                .stream()
                .map(m -> m.getClubId())
                .toList();

        if (clubIds.isEmpty()) return List.of();

        return clubIds.stream()
                .flatMap(clubId ->
                        postRepository
                                .findByOwnerIdAndOwnerTypeAndStatus(
                                        clubId,
                                        PostOwnerType.CLUB,
                                        PostStatus.PUBLISHED)
                                .stream()
                )
                .map(PostMapper::toDto)
                .sorted(Comparator.comparing(PostResponseDto::createdAt).reversed())
                .toList();
    }
}