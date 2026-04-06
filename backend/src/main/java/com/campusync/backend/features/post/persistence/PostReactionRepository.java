package com.campusync.backend.features.post.persistence;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PostReactionRepository extends JpaRepository<PostReaction, UUID> {

    List<PostReaction> findByPostId(UUID postId);

    /**
     * Pre-check before inserting — avoids relying solely on the DB unique constraint
     * to signal duplicates, so the service can throw a clean 409 rather than a
     * DataIntegrityViolationException bubbling up from the persistence layer.
     */
    boolean existsByPostIdAndUserIdAndEmoji(UUID postId, UUID userId, String emoji);

    /** Used by the remove path to find the exact row to delete. */
    Optional<PostReaction> findByPostIdAndUserIdAndEmoji(UUID postId, UUID userId, String emoji);

    /** Deletes all reactions for a given post. */
    void deleteAllByPostId(UUID postId);
}
