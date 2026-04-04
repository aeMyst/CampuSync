package com.campusync.backend.features.post.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.exceptions.PostNotEditableException;
import com.campusync.backend.features.post.persistence.Post;
import com.campusync.backend.features.post.persistence.PostCommentRepository;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostPhoto;
import com.campusync.backend.features.post.persistence.PostPhotoRepository;
import com.campusync.backend.features.post.persistence.PostReactionRepository;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.post.persistence.PostStatus;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.features.tags.persistence.PostTagRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import com.campusync.backend.infrastructure.media.SeaweedFsClient;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Deletes a post, including its photos from SeaweedFS and the DB.
 *
 * <p>Permission rules mirror {@link UpdatePostService}.
 * Status guard: only DRAFT or SCHEDULED posts are deletable;
 * PUBLISHED / EXPIRED throw {@link PostNotEditableException} (409).
 */
@Service
public class DeletePostService {

    private final PostRepository postRepository;
    private final PostPhotoRepository postPhotoRepository;
    private final PostCommentRepository postCommentRepository;
    private final PostReactionRepository postReactionRepository;
    private final PostTagRepository postTagRepository;
    private final UserRepository userRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final SeaweedFsClient seaweedFsClient;

    public DeletePostService(
            PostRepository postRepository,
            PostPhotoRepository postPhotoRepository,
            PostCommentRepository postCommentRepository,
            PostReactionRepository postReactionRepository,
            PostTagRepository postTagRepository,
            UserRepository userRepository,
            SuMembershipRepository suMembershipRepository,
            ClubMembershipRepository clubMembershipRepository,
            SeaweedFsClient seaweedFsClient
    ) {
        this.postRepository = postRepository;
        this.postPhotoRepository = postPhotoRepository;
        this.postCommentRepository = postCommentRepository;
        this.postReactionRepository = postReactionRepository;
        this.postTagRepository = postTagRepository;
        this.userRepository = userRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.seaweedFsClient = seaweedFsClient;
    }

    @Transactional
    public void delete(UUID postId, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new PostNotFoundException(postId));

        if (post.getStatus() == PostStatus.PUBLISHED || post.getStatus() == PostStatus.EXPIRED) {
            throw new PostNotEditableException(post.getId());
        }

        if (!isAllowed(caller, post)) {
            throw new InsufficientPermissionsException();
        }

        // Cascade: delete all photos from SeaweedFS before removing DB records.
        List<PostPhoto> photos = postPhotoRepository.findByPostIdOrderBySequenceAsc(postId);
        for (PostPhoto photo : photos) {
            seaweedFsClient.delete(photo.getStoragePath());
        }
        postPhotoRepository.deleteAllByPostId(postId);

        // Cascade: delete tags, reactions, and comments for the post.
        postTagRepository.deleteAllByPostId(postId);
        postReactionRepository.deleteAllByPostId(postId);
        postCommentRepository.deleteAllByPostId(postId);

        postRepository.delete(post);
    }

    private boolean isAllowed(User caller, Post post) {
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }
        if (caller.getUserId().equals(post.getAuthorId())) {
            return true;
        }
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
