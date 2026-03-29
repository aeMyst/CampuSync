package com.campusync.backend.features.post.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "post_reactions")
public class PostReaction {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "post_id", nullable = false)
    private UUID postId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "emoji", nullable = false, length = 64)
    private String emoji;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    protected PostReaction() {
    }

    public PostReaction(UUID id, UUID postId, UUID userId, String emoji, LocalDateTime createdAt) {
        this.id = id;
        this.postId = postId;
        this.userId = userId;
        this.emoji = emoji;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }

    public UUID getPostId() { return postId; }

    public UUID getUserId() { return userId; }

    public String getEmoji() { return emoji; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
