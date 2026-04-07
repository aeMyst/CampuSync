package com.campusync.backend.features.post.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.post.api.dto.CreatePostRequestDto;
import com.campusync.backend.features.post.api.dto.PostResponseDto;
import com.campusync.backend.features.post.persistence.Post;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostRecurrenceType;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.post.persistence.PostStatus;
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
 * Creates a new post for an SU or Club owner.
 *
 * <p>Permission rules:
 * <ul>
 *   <li>ADMIN – always allowed</li>
 *   <li>SU owner – caller must hold an active SU_EXEC or SU_PRESIDENT membership</li>
 *   <li>CLUB owner – caller must hold an active CLUB_EXEC or CLUB_PRESIDENT membership</li>
 *   <li>SU_MEMBER / CLUB_MEMBER → 403</li>
 * </ul>
 * Validation: if recurrenceType != NONE then announceAt must be present; recurrenceInterval, if
 * supplied, must be ≥ 1.
 */
@Service
public class CreatePostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final ClubMembershipRepository clubMembershipRepository;

    public CreatePostService(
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
    public PostResponseDto create(UUID ownerId, PostOwnerType ownerType, CreatePostRequestDto request, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        if (!isAllowed(caller, ownerId, ownerType)) {
            throw new InsufficientPermissionsException();
        }

        validateRequest(request);

        // Default to NONE so the entity is never left with a null recurrence type.
        PostRecurrenceType recurrence = request.recurrenceType() != null
                ? request.recurrenceType()
                : PostRecurrenceType.NONE;

        String linksJson = PostMapper.serializeLinks(request.links());

        Post post = new Post(
                UUID.randomUUID(),
                ownerType,
                ownerId,
                caller.getUserId(),
                request.title(),
                request.content(),
                request.announceAt(),
                request.status(),
                linksJson,
                recurrence,
                request.recurrenceInterval(),
                request.recurrenceEndAt(),
                null,
                null  // eventDate is deprecated; use eventStartAt / eventEndAt
        );
        post.setEventStartAt(request.eventStartAt());
        post.setEventEndAt(request.eventEndAt());
        post.setLocation(request.location());
        post.setMaxAttendees(request.maxAttendees());

        post.setEventStartAt(request.eventStartAt());
        post.setEventEndAt(request.eventEndAt());
        post.setLocation(request.location());

        postRepository.save(post);
        return PostMapper.toDto(post);
    }

    private void validateRequest(CreatePostRequestDto request) {
        PostStatus status = request.status();
        if (status != PostStatus.DRAFT && status != PostStatus.SCHEDULED) {
            throw new IllegalArgumentException("Status must be DRAFT or SCHEDULED on creation");
        }
        PostRecurrenceType recurrence = request.recurrenceType() != null
                ? request.recurrenceType()
                : PostRecurrenceType.NONE;
        if (recurrence != PostRecurrenceType.NONE && request.announceAt() == null) {
            throw new IllegalArgumentException("announceAt is required when recurrenceType is not NONE");
        }
        if (request.recurrenceInterval() != null && request.recurrenceInterval() < 1) {
            throw new IllegalArgumentException("recurrenceInterval must be >= 1");
        }
    }

    private boolean isAllowed(User caller, UUID ownerId, PostOwnerType ownerType) {
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }
        return switch (ownerType) {
            case SU -> suMembershipRepository
                    .findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(ownerId, caller.getUserId())
                    .map(m -> m.getRole() == SuMembershipRole.SU_EXEC || m.getRole() == SuMembershipRole.SU_PRESIDENT)
                    .orElse(false);
            case CLUB -> clubMembershipRepository
                    .findByClubIdAndUserIdAndUnjoinAtIsNull(ownerId, caller.getUserId())
                    .map(m -> m.getRole() == ClubMembershipRole.CLUB_EXEC || m.getRole() == ClubMembershipRole.CLUB_PRESIDENT)
                    .orElse(false);
        };
    }

}
