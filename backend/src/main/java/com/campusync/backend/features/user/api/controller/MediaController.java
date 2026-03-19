package com.campusync.backend.features.user.api.controller;

import com.campusync.backend.infrastructure.media.SeaweedFsClient;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.concurrent.TimeUnit;

/** Proxies media files from SeaweedFS. Paths under /api/media/** are public (see SecurityConfig). */
@RestController
@RequestMapping("/api/media")
public class MediaController {

    private final UserRepository userRepository;
    private final SeaweedFsClient seaweedFsClient;

    public MediaController(UserRepository userRepository, SeaweedFsClient seaweedFsClient) {
        this.userRepository = userRepository;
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
                .cacheControl(CacheControl.maxAge(1, TimeUnit.DAYS).cachePublic())
                .body(upstream.getBody());
    }
}
