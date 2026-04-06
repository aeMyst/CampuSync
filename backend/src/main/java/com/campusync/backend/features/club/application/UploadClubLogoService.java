package com.campusync.backend.features.club.application;

import com.campusync.backend.infrastructure.media.MediaProperties;
import com.campusync.backend.infrastructure.media.SeaweedFsClient;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.Club;
import com.campusync.backend.features.club.persistence.ClubRepository;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class UploadClubLogoService {

    /** Rejects anything over 5 MB before we even attempt a SeaweedFS write. */
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024L; // 5 MB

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
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("File must be an image");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File exceeds maximum allowed size of 5 MB");
        }

        /*
         * Convert to JPEG regardless of what the user uploaded. This normalises the
         * stored format to a single known type and prevents storing unexpected formats
         * (e.g. SVG, TIFF, animated GIF) in SeaweedFS.
         */
        byte[] jpegBytes;
        try {
            jpegBytes = convertToJpeg(file.getBytes());
        } catch (IOException e) {
            throw new IllegalArgumentException("Could not process image file. Ensure it is a valid JPEG or PNG.");
        }

        // Logo is always overwritten at the same SeaweedFS path so storage doesn't grow unboundedly.
        String filerPath = "/uploads/clubs/" + clubId + "/logo/logo.jpg";

        /*
         * Append a timestamp to the public URL on every upload. Because the DB record
         * for logoUrl changes, the frontend React Query cache is invalidated and the
         * browser sees a brand-new URL — preventing stale cached images from appearing.
         */
        String publicUrl = mediaProperties.getPublicBaseUrl() + "/clubs/" + clubId + "/logo?v=" + System.currentTimeMillis();

        try {
            seaweedFsClient.put(filerPath, jpegBytes, "image/jpeg");
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload club logo to storage", e);
        }

        club.setLogoUrl(publicUrl);
        club.setLogoPath(filerPath);
        clubRepository.save(club);

        return publicUrl;
    }

    /**
     * Converts any uploaded image format to a JPEG byte array.
     * <p>
     * We flatten to RGB first because ImageIO's JPEG encoder cannot write images
     * that contain an alpha channel (e.g. PNG with transparency). Without this
     * step those uploads would produce a silent failure from ImageIO.write().
     * White is used as the matte colour for any transparent areas.
     */
    private static byte[] convertToJpeg(byte[] input) throws IOException {
        BufferedImage src = ImageIO.read(new ByteArrayInputStream(input));
        if (src == null) {
            throw new IOException("Unrecognised image format");
        }
        BufferedImage rgb = new BufferedImage(src.getWidth(), src.getHeight(), BufferedImage.TYPE_INT_RGB);
        rgb.createGraphics().drawImage(src, 0, 0, java.awt.Color.WHITE, null);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        if (!ImageIO.write(rgb, "jpeg", out)) {
            throw new IOException("Failed to encode image as JPEG");
        }
        return out.toByteArray();
    }
}
