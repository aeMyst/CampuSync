package com.campusync.backend.features.user.api.controller;

import com.campusync.backend.infrastructure.media.SeaweedFsClient;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.post.exceptions.PostPhotoNotFoundException;
import com.campusync.backend.features.post.persistence.PostPhotoRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Proxies media files from SeaweedFS. Paths under /api/media/** are public (see SecurityConfig). */
@RestController
@RequestMapping("/api/media")
public class MediaController {

    private final UserRepository userRepository;
    private final PostPhotoRepository postPhotoRepository;
    private final ClubRepository clubRepository;
    private final SeaweedFsClient seaweedFsClient;

    public MediaController(
            UserRepository userRepository,
            PostPhotoRepository postPhotoRepository,
            ClubRepository clubRepository,
            SeaweedFsClient seaweedFsClient
    ) {
        this.userRepository = userRepository;
        this.postPhotoRepository = postPhotoRepository;
        this.clubRepository = clubRepository;
        this.seaweedFsClient = seaweedFsClient;
    }

    @GetMapping("/users/{userId}/avatar")
    @Operation(summary = "Serve user avatar image (public)", security = {})
    public ResponseEntity<Resource> userAvatar(@PathVariable UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        String avatarPath = user.getAvatarPath();
        if (avatarPath == null) {
            return ResponseEntity.notFound().build();
        }

        ResponseEntity<Resource> upstream = seaweedFsClient.get(avatarPath);
        return ResponseEntity.status(upstream.getStatusCode())
                .headers(upstream.getHeaders())
                .cacheControl(CacheControl.maxAge(365, TimeUnit.DAYS).cachePublic().immutable())
                .body(upstream.getBody());
    }

    @GetMapping("/posts/{postId}/photos/{photoId}")
    @Operation(summary = "Serve a post photo image (public)", security = {})
    public ResponseEntity<Resource> postPhoto(
            @PathVariable UUID postId,
            @PathVariable UUID photoId
    ) {
        var photo = postPhotoRepository.findById(photoId)
                .orElseThrow(() -> new PostPhotoNotFoundException(photoId));

        ResponseEntity<Resource> upstream = seaweedFsClient.get(photo.getStoragePath());
        return ResponseEntity.status(upstream.getStatusCode())
                .headers(upstream.getHeaders())
                .cacheControl(CacheControl.maxAge(1, TimeUnit.DAYS).cachePublic())
                .body(upstream.getBody());
    }

    @GetMapping("/clubs/{clubId}/logo")
    @Operation(summary = "Serve a club logo image (public)", security = {})
    public ResponseEntity<Resource> clubLogo(@PathVariable UUID clubId) {
        var club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        String logoPath = club.getLogoPath();
        if (logoPath == null) {
            return ResponseEntity.notFound().build();
        }

        ResponseEntity<Resource> upstream = seaweedFsClient.get(logoPath);
        return ResponseEntity.status(upstream.getStatusCode())
                .headers(upstream.getHeaders())
                // no-store: club images are mutable (re-uploaded in place). The ?v=timestamp
                // suffix on the stored URL acts as the cache-buster at the React Query layer;
                // we must not also cache at the browser layer or stale images will reappear.
                .cacheControl(CacheControl.noStore())
                .body(upstream.getBody());
    }

    @GetMapping("/clubs/{clubId}/banner")
    @Operation(summary = "Serve a club banner image (public)", security = {})
    public ResponseEntity<Resource> clubBanner(@PathVariable UUID clubId) {
        var club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        String bannerPath = club.getBannerPath();
        if (bannerPath == null) {
            return ResponseEntity.notFound().build();
        }

        ResponseEntity<Resource> upstream = seaweedFsClient.get(bannerPath);
        return ResponseEntity.status(upstream.getStatusCode())
                .headers(upstream.getHeaders())
                // Same no-store reasoning as clubLogo above.
                .cacheControl(CacheControl.noStore())
                .body(upstream.getBody());
    }
}
