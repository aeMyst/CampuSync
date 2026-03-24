package com.campusync.backend.features.post.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Represents a single photo attached to a {@link Post}.
 * Photos within a post are ordered by {@code sequence} (0-based, ascending).
 * The binary image is stored in SeaweedFS; only the filer path and the public-facing URL
 * are persisted here.
 */
@Entity
@Table(name = "post_photos")
public class PostPhoto {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "post_id", nullable = false)
    private UUID postId;

    /** Internal SeaweedFS filer path, e.g. {@code /uploads/posts/{postId}/photos/{id}.jpg}. */
    @Column(name = "storage_path", nullable = false, length = 512)
    private String storagePath;

    /** Public URL served via the backend media proxy, e.g. {@code /api/media/posts/{postId}/photos/{id}}. */
    @Column(name = "url", nullable = false, length = 512)
    private String url;

    /** 0-based position within the post's photo gallery. Lower values appear first. */
    @Column(name = "sequence", nullable = false)
    private int sequence;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    protected PostPhoto() {
    }

    public PostPhoto(UUID id, UUID postId, String storagePath, String url, int sequence) {
        this.id = id;
        this.postId = postId;
        this.storagePath = storagePath;
        this.url = url;
        this.sequence = sequence;
        this.createdAt = LocalDateTime.now();
    }

    public UUID getId() { return id; }

    public UUID getPostId() { return postId; }

    public String getStoragePath() { return storagePath; }

    public String getUrl() { return url; }

    public int getSequence() { return sequence; }
    public void setSequence(int sequence) { this.sequence = sequence; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
