package com.campusync.backend.features.post.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.post.api.dto.PostPhotoResponseDto;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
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
import com.campusync.backend.infrastructure.media.MediaProperties;
import com.campusync.backend.infrastructure.media.SeaweedFsClient;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

/**
 * Uploads a photo to SeaweedFS and records it in the {@code post_photos} table.
 * The photo is appended to the end of the post's existing photo sequence.
 *
 * <p>Permission rules mirror {@link CreatePostService}:
 * ADMIN, or an active SU_EXEC/SU_PRESIDENT (SU post) or CLUB_EXEC/CLUB_PRESIDENT (Club post).
 */
@Service
public class UploadPostPhotoService {

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024L; // 10 MB
    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp",
            "image/gif", "gif"
    );

    private final PostRepository postRepository;
    private final PostPhotoRepository postPhotoRepository;
    private final UserRepository userRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final SeaweedFsClient seaweedFsClient;
    private final MediaProperties mediaProperties;

    public UploadPostPhotoService(
            PostRepository postRepository,
            PostPhotoRepository postPhotoRepository,
            UserRepository userRepository,
            SuMembershipRepository suMembershipRepository,
            ClubMembershipRepository clubMembershipRepository,
            SeaweedFsClient seaweedFsClient,
            MediaProperties mediaProperties
    ) {
        this.postRepository = postRepository;
        this.postPhotoRepository = postPhotoRepository;
        this.userRepository = userRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.seaweedFsClient = seaweedFsClient;
        this.mediaProperties = mediaProperties;
    }

    @Transactional
    public PostPhotoResponseDto upload(UUID postId, MultipartFile file, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new PostNotFoundException(postId));

        if (!isAllowed(caller, post)) {
            throw new InsufficientPermissionsException();
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.containsKey(contentType)) {
            throw new IllegalArgumentException("Unsupported file type. Allowed: jpeg, png, webp, gif");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File exceeds maximum allowed size of 10 MB");
        }

        // Sequence = current max + 1; first photo in the post gets sequence 0.
        int nextSequence = postPhotoRepository.findFirstByPostIdOrderBySequenceDesc(postId)
                .map(p -> p.getSequence() + 1)
                .orElse(0);

        UUID photoId = UUID.randomUUID();
        String ext = ALLOWED_TYPES.get(contentType);
        String storagePath = "/uploads/posts/" + postId + "/photos/" + photoId + "." + ext;
        String publicUrl = mediaProperties.getPublicBaseUrl() + "/posts/" + postId + "/photos/" + photoId;

        try {
            seaweedFsClient.put(storagePath, file.getBytes(), contentType);
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload photo to storage", e);
        }

        PostPhoto photo = new PostPhoto(photoId, postId, storagePath, publicUrl, nextSequence);
        postPhotoRepository.save(photo);

        return new PostPhotoResponseDto(photo.getId(), photo.getPostId(), photo.getUrl(), photo.getSequence(), photo.getCreatedAt());
    }

    private boolean isAllowed(User caller, Post post) {
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }
        return switch (post.getOwnerType()) {
            case SU -> suMembershipRepository
                    .findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(post.getOwnerId(), caller.getUserId())
                    .map(m -> m.getRole() == SuMembershipRole.SU_EXEC || m.getRole() == SuMembershipRole.SU_PRESIDENT)
                    .orElse(false);
            case CLUB -> clubMembershipRepository
                    .findByClubIdAndUserIdAndUnjoinAtIsNull(post.getOwnerId(), caller.getUserId())
                    .map(m -> m.getRole() == ClubMembershipRole.CLUB_EXEC || m.getRole() == ClubMembershipRole.CLUB_PRESIDENT)
                    .orElse(false);
        };
    }
}
