package com.campusync.backend.features.post.persistence;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Data access for {@link Post} entities. */
public interface PostRepository extends JpaRepository<Post, UUID> {

    List<Post> findByOwnerIdAndOwnerType(UUID ownerId, PostOwnerType ownerType);

    List<Post> findByOwnerIdAndOwnerTypeAndStatus(UUID ownerId, PostOwnerType ownerType, PostStatus status);

    /** Used by the scheduler to find all posts ready to be published. */
    List<Post> findAllByStatusAndAnnounceAtBefore(PostStatus status, LocalDateTime dateTime);

    // Used by the global calendar — all published posts that have event dates set
    List<Post> findAllByStatusAndEventStartAtIsNotNull(PostStatus status);
}
