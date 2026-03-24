package com.campusync.backend.features.post.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.post.exceptions.PostPhotoNotFoundException;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostPhoto;
import com.campusync.backend.features.post.persistence.PostPhotoRepository;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import com.campusync.backend.infrastructure.media.SeaweedFsClient;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Deletes a single photo from SeaweedFS and removes its DB record.
 * Permission rules mirror {@link UpdatePostService}: ADMIN, post author, or President of the owner.
 */
@Service
public class DeletePostPhotoService {

    private final PostPhotoRepository postPhotoRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final SeaweedFsClient seaweedFsClient;

    public DeletePostPhotoService(
            PostPhotoRepository postPhotoRepository,
            PostRepository postRepository,
            UserRepository userRepository,
            SuMembershipRepository suMembershipRepository,
            ClubMembershipRepository clubMembershipRepository,
            SeaweedFsClient seaweedFsClient
    ) {
        this.postPhotoRepository = postPhotoRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.seaweedFsClient = seaweedFsClient;
    }

    @Transactional
    public void delete(UUID photoId, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        PostPhoto photo = postPhotoRepository.findById(photoId)
                .orElseThrow(() -> new PostPhotoNotFoundException(photoId));

        var post = postRepository.findById(photo.getPostId())
                .orElseThrow(() -> new PostPhotoNotFoundException(photoId));

        if (!isAllowed(caller, post.getAuthorId(), post.getOwnerId(), post.getOwnerType())) {
            throw new InsufficientPermissionsException();
        }

        seaweedFsClient.delete(photo.getStoragePath());
        postPhotoRepository.delete(photo);
    }

    private boolean isAllowed(User caller, UUID authorId, UUID ownerId, PostOwnerType ownerType) {
        if (caller.getRole() == UserRole.ADMIN) return true;
        if (caller.getUserId().equals(authorId)) return true;
        return isPresident(caller, ownerId, ownerType);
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
