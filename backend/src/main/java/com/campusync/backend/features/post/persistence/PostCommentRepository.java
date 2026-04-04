package com.campusync.backend.features.post.persistence;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Data access for {@link PostComment} entities. */
public interface PostCommentRepository extends JpaRepository<PostComment, UUID> {

    /** Returns all comments for a post ordered by creation time ascending. */
    List<PostComment> findByPostIdOrderByCreatedAtAsc(UUID postId);

    /**
     * Deletes all replies whose parent is the given comment id.
     * Must be called before deleting the parent comment itself to avoid
     * FK constraint violations on {@code parent_comment_id}.
     */
    void deleteAllByParentCommentId(UUID parentCommentId);

    /** Deletes all comments for a given post. */
    void deleteAllByPostId(UUID postId);
}
