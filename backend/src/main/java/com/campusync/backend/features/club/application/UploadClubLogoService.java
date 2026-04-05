package com.campusync.backend.features.club.application;

import com.campusync.backend.infrastructure.media.MediaProperties;
import com.campusync.backend.infrastructure.media.SeaweedFsClient;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.Club;
import com.campusync.backend.features.club.persistence.ClubRepository;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class UploadClubLogoService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024L; // 5 MB
    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp"
    );

    private final ClubRepository clubRepository;
    private final SeaweedFsClient seaweedFsClient;
    private final MediaProperties mediaProperties;

    public UploadClubLogoService(
            ClubRepository clubRepository,
            SeaweedFsClient seaweedFsClient,
            MediaProperties mediaProperties
    ) {
        this.clubRepository = clubRepository;
        this.seaweedFsClient = seaweedFsClient;
        this.mediaProperties = mediaProperties;
    }

    @Transactional
    public String upload(UUID clubId, MultipartFile file) {
        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.containsKey(contentType)) {
            throw new IllegalArgumentException("Unsupported file type. Allowed: jpeg, png, webp");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File exceeds maximum allowed size of 5 MB");
        }

        String ext = ALLOWED_TYPES.get(contentType);
        String filerPath = "/uploads/clubs/" + clubId + "/logo/logo." + ext;
        String publicUrl = mediaProperties.getPublicBaseUrl() + "/clubs/" + clubId + "/logo";

        try {
            byte[] bytes = file.getBytes();
            seaweedFsClient.put(filerPath, bytes, contentType);
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload club logo to storage", e);
        }

        club.setLogoUrl(publicUrl);
        club.setLogoPath(filerPath);
        clubRepository.save(club);

        return publicUrl;
    }
}
