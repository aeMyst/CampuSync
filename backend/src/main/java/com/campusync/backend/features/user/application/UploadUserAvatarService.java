package com.campusync.backend.features.user.application;

import com.campusync.backend.infrastructure.media.MediaProperties;
import com.campusync.backend.infrastructure.media.SeaweedFsClient;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.io.IOException;
import java.util.Map;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class UploadUserAvatarService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024L; // 5 MB
    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp"
    );

    private final UserRepository userRepository;
    private final SeaweedFsClient seaweedFsClient;
    private final MediaProperties mediaProperties;

    public UploadUserAvatarService(
            UserRepository userRepository,
            SeaweedFsClient seaweedFsClient,
            MediaProperties mediaProperties
    ) {
        this.userRepository = userRepository;
        this.seaweedFsClient = seaweedFsClient;
        this.mediaProperties = mediaProperties;
    }

    @Transactional
    public String upload(String email, MultipartFile file) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.containsKey(contentType)) {
            throw new IllegalArgumentException("Unsupported file type. Allowed: jpeg, png, webp");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File exceeds maximum allowed size of 5 MB");
        }

        String ext = ALLOWED_TYPES.get(contentType);
        String filerPath = "/uploads/users/" + user.getUserId() + "/avatar/avatar." + ext;
        String publicUrl = mediaProperties.getPublicBaseUrl() + "/users/" + user.getUserId() + "/avatar?v=" + System.currentTimeMillis();

        try {
            byte[] bytes = file.getBytes();
            seaweedFsClient.put(filerPath, bytes, contentType);
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload avatar to storage", e);
        }

        user.setAvatarUrl(publicUrl);
        user.setAvatarPath(filerPath);
        userRepository.save(user);

        return publicUrl;
    }
}
