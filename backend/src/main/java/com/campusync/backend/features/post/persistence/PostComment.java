package com.campusync.backend.features.post.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * A flat comment on a {@link Post}.
 *
 * <p>Only one level of nesting is permitted: a reply's {@code parentCommentId} must point
 * to a top-level comment (one whose own {@code parentCommentId} is null). This constraint
 * is enforced at the service layer rather than in the database so the schema stays simple.
 */
@Entity
@Table(name = "post_comments")
public class PostComment {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "post_id", nullable = false)
    private UUID postId;

    @Column(name = "author_id", nullable = false)
    private UUID authorId;

    /**
     * Null for top-level comments; non-null for replies.
     * Must always reference a top-level comment — replies to replies are rejected by
     * {@link com.campusync.backend.features.post.application.CreateCommentService}.
     */
    @Column(name = "parent_comment_id")
    private UUID parentCommentId;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    protected PostComment() {
    }

    public PostComment(UUID id, UUID postId, UUID authorId, UUID parentCommentId, String content, LocalDateTime createdAt) {
        this.id = id;
        this.postId = postId;
        this.authorId = authorId;
        this.parentCommentId = parentCommentId;
        this.content = content;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }

    public UUID getPostId() { return postId; }

    public UUID getAuthorId() { return authorId; }

    public UUID getParentCommentId() { return parentCommentId; }

    public String getContent() { return content; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
