package com.campusync.backend.features.tags.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TagRepository extends JpaRepository<Tag, UUID> {

    List<Tag> findBySlugIn(List<String> slugs);

    Optional<Tag> findBySlug(String slug);
}
