package com.campusync.backend.features.post.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.post.exceptions.CommentNotFoundException;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.persistence.Post;
import com.campusync.backend.features.post.persistence.PostComment;
import com.campusync.backend.features.post.persistence.PostCommentRepository;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Deletes a comment. Allowed for: comment author, ADMIN, or an active Club/SU Exec/President
 * of the post's owning entity.
 */
@Service
public class DeleteCommentService {

    private final PostCommentRepository postCommentRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final SuMembershipRepository suMembershipRepository;

    public DeleteCommentService(
            PostCommentRepository postCommentRepository,
            PostRepository postRepository,
            UserRepository userRepository,
            ClubMembershipRepository clubMembershipRepository,
            SuMembershipRepository suMembershipRepository
    ) {
        this.postCommentRepository = postCommentRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.suMembershipRepository = suMembershipRepository;
    }

    @Transactional
    public void delete(UUID commentId, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        PostComment comment = postCommentRepository.findById(commentId)
                .orElseThrow(() -> new CommentNotFoundException(commentId));

        Post post = postRepository.findById(comment.getPostId())
                .orElseThrow(() -> new PostNotFoundException(comment.getPostId()));

        if (!isAllowed(caller, comment, post)) {
            throw new InsufficientPermissionsException();
        }

        // Replies must be removed before the parent to satisfy the FK constraint on
        // parent_comment_id. Only top-level comments can have replies, so this branch
        // only fires when parentCommentId is null (i.e. this IS the parent).
        if (comment.getParentCommentId() == null) {
            postCommentRepository.deleteAllByParentCommentId(commentId);
        }

        postCommentRepository.deleteById(commentId);
    }

    /**
     * Permission matrix:
     * <ul>
     *   <li>ADMIN — always allowed</li>
     *   <li>Comment author — always allowed (own comment)</li>
     *   <li>Club post — active CLUB_EXEC or CLUB_PRESIDENT of the owning club</li>
     *   <li>SU post — active SU_EXEC or SU_PRESIDENT of the owning student union</li>
     * </ul>
     * Moderators can remove any comment on posts they govern, matching the same
     * permission model used by {@link CreatePostService} for post creation.
     */
    private boolean isAllowed(User caller, PostComment comment, Post post) {
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }
        if (caller.getUserId().equals(comment.getAuthorId())) {
            return true;
        }
        // For non-owners, check whether the caller holds a moderator role in
        // the entity (club or SU) that owns the post.
        return switch (post.getOwnerType()) {
            case CLUB -> clubMembershipRepository
                    .findByClubIdAndUserIdAndUnjoinAtIsNull(post.getOwnerId(), caller.getUserId())
                    .map(m -> m.getRole() == ClubMembershipRole.CLUB_EXEC || m.getRole() == ClubMembershipRole.CLUB_PRESIDENT)
                    .orElse(false);
            case SU -> suMembershipRepository
                    .findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(post.getOwnerId(), caller.getUserId())
                    .map(m -> m.getRole() == SuMembershipRole.SU_EXEC || m.getRole() == SuMembershipRole.SU_PRESIDENT)
                    .orElse(false);
        };
    }
}
