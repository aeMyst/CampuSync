package com.campusync.backend.features.post.persistence;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PostRepository extends JpaRepository<Post, UUID> {

    List<Post> findByOwnerIdAndOwnerType(UUID ownerId, PostOwnerType ownerType);

    List<Post> findByOwnerIdAndOwnerTypeAndStatus(UUID ownerId, PostOwnerType ownerType, PostStatus status);

    List<Post> findAllByStatusAndAnnounceAtBefore(PostStatus status, LocalDateTime dateTime);

    List<Post> findAllByStatusAndEventStartAtIsNotNull(PostStatus status);

    @Query("SELECT p FROM Post p WHERE p.status = 'PUBLISHED' AND " +
            "(LOWER(p.title) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
            "LOWER(p.content) LIKE LOWER(CONCAT('%', :q, '%')))")
    List<Post> searchPublished(@Param("q") String q);
}