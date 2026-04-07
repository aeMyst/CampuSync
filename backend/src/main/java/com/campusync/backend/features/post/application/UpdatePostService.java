package com.campusync.backend.features.post.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.post.api.dto.PostResponseDto;
import com.campusync.backend.features.post.api.dto.UpdatePostRequestDto;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.exceptions.PostNotEditableException;
import com.campusync.backend.features.post.persistence.Post;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.post.persistence.PostStatus;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import java.time.LocalDateTime;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Updates a post.
 *
 * <p>Permission rules:
 * <ul>
 *   <li>ADMIN – always allowed</li>
 *   <li>Caller is the post's author – allowed</li>
 *   <li>Caller holds an active SU_PRESIDENT / CLUB_PRESIDENT membership in the owner – allowed</li>
 *   <li>SU_EXEC / CLUB_EXEC who is not the author → 403</li>
 * </ul>
 * Status guard: PUBLISHED and EXPIRED posts throw {@link PostNotEditableException} (409).
 */
@Service
public class UpdatePostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final ClubMembershipRepository clubMembershipRepository;

    public UpdatePostService(
            PostRepository postRepository,
            UserRepository userRepository,
            SuMembershipRepository suMembershipRepository,
            ClubMembershipRepository clubMembershipRepository
    ) {
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.clubMembershipRepository = clubMembershipRepository;
    }

    @Transactional
    public PostResponseDto update(UUID postId, UpdatePostRequestDto request, String callerEmail) {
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

        applyUpdates(post, request);
        postRepository.save(post);
        return PostMapper.toDto(post);
    }

    private void applyUpdates(Post post, UpdatePostRequestDto request) {
        if (request.title() != null) post.setTitle(request.title());
        if (request.content() != null) post.setContent(request.content());
        if (request.announceAt() != null) post.setAnnounceAt(request.announceAt());
        if (request.status() != null) post.setStatus(request.status());
        if (request.links() != null) post.setLinks(PostMapper.serializeLinks(request.links()));
        if (request.recurrenceType() != null) post.setRecurrenceType(request.recurrenceType());
        if (request.recurrenceInterval() != null) post.setRecurrenceInterval(request.recurrenceInterval());
        if (request.recurrenceEndAt() != null) post.setRecurrenceEndAt(request.recurrenceEndAt());
        if (request.eventDate() != null) post.setEventDate(request.eventDate());
        if (request.eventStartAt() != null) post.setEventStartAt(request.eventStartAt());
        if (request.eventEndAt() != null) post.setEventEndAt(request.eventEndAt());
        if (request.location() != null) post.setLocation(request.location());
        if (request.maxAttendees() != null) post.setMaxAttendees(request.maxAttendees());
        post.setUpdatedAt(LocalDateTime.now());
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
