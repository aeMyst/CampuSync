package com.campusync.backend.features.post.persistence;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Data access for {@link PostPhoto} entities. */
public interface PostPhotoRepository extends JpaRepository<PostPhoto, UUID> {

    /** Returns all photos for a post in display order. */
    List<PostPhoto> findByPostIdOrderBySequenceAsc(UUID postId);

    /** Returns the highest sequence value currently assigned to photos of a post. */
    Optional<PostPhoto> findFirstByPostIdOrderBySequenceDesc(UUID postId);

    /** Deletes all photos belonging to a post — used when the post itself is deleted. */
    void deleteAllByPostId(UUID postId);
}
