package com.campusync.backend.features.post.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.post.api.dto.PostPhotoResponseDto;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.exceptions.PostPhotoNotFoundException;
import com.campusync.backend.features.post.persistence.Post;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostPhoto;
import com.campusync.backend.features.post.persistence.PostPhotoRepository;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Reorders the photos of a post by accepting a complete ordered list of photo IDs.
 * The supplied list must contain every photo ID belonging to the post — no additions or removals.
 * Sequence values are reassigned 0, 1, 2 … matching the caller's preferred order.
 *
 * <p>Permission rules mirror {@link UpdatePostService}.
 */
@Service
public class ReorderPostPhotosService {

    private final PostRepository postRepository;
    private final PostPhotoRepository postPhotoRepository;
    private final UserRepository userRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final ClubMembershipRepository clubMembershipRepository;

    public ReorderPostPhotosService(
            PostRepository postRepository,
            PostPhotoRepository postPhotoRepository,
            UserRepository userRepository,
            SuMembershipRepository suMembershipRepository,
            ClubMembershipRepository clubMembershipRepository
    ) {
        this.postRepository = postRepository;
        this.postPhotoRepository = postPhotoRepository;
        this.userRepository = userRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.clubMembershipRepository = clubMembershipRepository;
    }

    @Transactional
    public List<PostPhotoResponseDto> reorder(UUID postId, List<UUID> orderedPhotoIds, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new PostNotFoundException(postId));

        if (!isAllowed(caller, post)) {
            throw new InsufficientPermissionsException();
        }

        List<PostPhoto> existing = postPhotoRepository.findByPostIdOrderBySequenceAsc(postId);
        // Index by id for O(1) lookup during sequence reassignment.
        Map<UUID, PostPhoto> byId = existing.stream()
                .collect(Collectors.toMap(PostPhoto::getId, Function.identity()));

        // Partial reorders are rejected — callers must always supply the full set to avoid gaps.
        if (orderedPhotoIds.size() != existing.size()) {
            throw new IllegalArgumentException(
                    "orderedPhotoIds must contain all " + existing.size() + " photo(s) for this post");
        }

        for (int i = 0; i < orderedPhotoIds.size(); i++) {
            UUID photoId = orderedPhotoIds.get(i);
            PostPhoto photo = byId.get(photoId);
            if (photo == null) {
                throw new PostPhotoNotFoundException(photoId);
            }
            photo.setSequence(i);
            postPhotoRepository.save(photo);
        }

        return postPhotoRepository.findByPostIdOrderBySequenceAsc(postId).stream()
                .map(p -> new PostPhotoResponseDto(p.getId(), p.getPostId(), p.getUrl(), p.getSequence(), p.getCreatedAt()))
                .toList();
    }

    private boolean isAllowed(User caller, Post post) {
        if (caller.getRole() == UserRole.ADMIN) return true;
        if (caller.getUserId().equals(post.getAuthorId())) return true;
        return isPresident(caller, post.getOwnerId(), post.getOwnerType());
    }

    private boolean isPresident(User caller, UUID ownerId, PostOwnerType ownerType) {
        return switch (ownerType) {
            case SU -> suMembershipRepository
                    .findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(ownerId, caller.getUserId())
                    .map(m -> m.getRole() == SuMembershipRole.SU_PRESIDENT)
                    .orElse(false);
            case CLUB -> clubMembershipRepository
                    .findByClubIdAndUserIdAndUnjoinAtIsNull(ownerId, caller.getUserId())
                    .map(m -> m.getRole() == ClubMembershipRole.CLUB_PRESIDENT)
                    .orElse(false);
        };
    }
}
