package com.campusync.backend.features.club.persistence;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ClubTagRepository extends JpaRepository<ClubTag, UUID> {

    List<ClubTag> findByClubId(UUID clubId);

    /** Returns all ClubTags whose tag name or slug matches the query. */
    @Query("SELECT ct FROM ClubTag ct WHERE " +
            "LOWER(ct.tag.name) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
            "LOWER(ct.tag.slug) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<ClubTag> findByTagNameOrSlugContaining(@Param("q") String q);
}