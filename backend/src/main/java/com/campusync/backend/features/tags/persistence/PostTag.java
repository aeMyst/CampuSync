package com.campusync.backend.features.tags.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.UUID;

@Entity
@Table(
        name = "post_tags",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_post_tag",
                columnNames = {"post_id", "tag_id"}
        )
)
public class PostTag {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "post_id", nullable = false)
    private UUID postId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tag_id", nullable = false)
    private Tag tag;

    protected PostTag() {
    }

    public PostTag(UUID id, UUID postId, Tag tag) {
        this.id = id;
        this.postId = postId;
        this.tag = tag;
    }

    public UUID getId() { return id; }

    public UUID getPostId() { return postId; }

    public Tag getTag() { return tag; }
}
