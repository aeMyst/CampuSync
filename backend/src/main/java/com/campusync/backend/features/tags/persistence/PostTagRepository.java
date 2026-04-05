package com.campusync.backend.features.tags.persistence;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface PostTagRepository extends JpaRepository<PostTag, UUID> {

    List<PostTag> findByPostId(UUID postId);

    @Modifying
    @Query("DELETE FROM PostTag pt WHERE pt.postId = :postId AND pt.tag.id IN :tagIds")
    void deleteByPostIdAndTagIdIn(@Param("postId") UUID postId, @Param("tagIds") List<UUID> tagIds);

    @Modifying
    @Query("DELETE FROM PostTag pt WHERE pt.postId = :postId")
    void deleteAllByPostId(@Param("postId") UUID postId);

    /** Returns all PostTags whose tag name or slug matches the query. */
    @Query("SELECT pt FROM PostTag pt WHERE " +
            "LOWER(pt.tag.name) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
            "LOWER(pt.tag.slug) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<PostTag> findByTagNameOrSlugContaining(@Param("q") String q);
}