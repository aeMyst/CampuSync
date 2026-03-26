package com.campusync.backend.features.tags.api.controller;

import com.campusync.backend.features.tags.api.dto.CreateTagRequest;
import com.campusync.backend.features.tags.api.dto.TagResponse;
import com.campusync.backend.features.tags.application.CreateTagService;
import com.campusync.backend.features.tags.application.GetAllTagsService;
import com.campusync.backend.features.tags.persistence.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tags")
public class TagController {

    private final CreateTagService createTagService;
    private final GetAllTagsService getAllTagsService;

    public TagController(CreateTagService createTagService, GetAllTagsService getAllTagsService) {
        this.createTagService = createTagService;
        this.getAllTagsService = getAllTagsService;
    }

    @GetMapping
    public ResponseEntity<List<TagResponse>> getAllTags() {
        List<TagResponse> tags = getAllTagsService.execute()
                .stream()
                .map(TagResponse::from)
                .toList();
        return ResponseEntity.ok(tags);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TagResponse> createTag(@RequestBody @Valid CreateTagRequest request) {
        Tag tag = createTagService.execute(request.name(), request.slug());
        return ResponseEntity.status(HttpStatus.CREATED).body(TagResponse.from(tag));
    }
}