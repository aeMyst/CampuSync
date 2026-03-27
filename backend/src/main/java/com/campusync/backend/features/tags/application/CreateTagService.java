package com.campusync.backend.features.tags.application;

import com.campusync.backend.features.tags.exceptions.TagAlreadyExistsException;
import com.campusync.backend.features.tags.persistence.Tag;
import com.campusync.backend.features.tags.persistence.TagRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class CreateTagService {

    private final TagRepository tagRepository;

    public CreateTagService(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    @Transactional
    public Tag execute(String name, String slug) {
        if (tagRepository.findBySlug(slug).isPresent()) {
            throw new TagAlreadyExistsException(slug);
        }

        Tag tag = new Tag(UUID.randomUUID(), name, slug);
        return tagRepository.save(tag);
    }
}
