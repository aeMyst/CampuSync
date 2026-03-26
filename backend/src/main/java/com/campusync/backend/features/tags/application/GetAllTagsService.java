package com.campusync.backend.features.tags.application;

import com.campusync.backend.features.tags.persistence.Tag;
import com.campusync.backend.features.tags.persistence.TagRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class GetAllTagsService {

    private final TagRepository tagRepository;

    public GetAllTagsService(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    @Transactional(readOnly = true)
    public List<Tag> execute() {
        return tagRepository.findAll();
    }
}