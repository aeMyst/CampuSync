package com.campusync.backend.features.tags.api.controller;

import com.campusync.backend.features.tags.api.dto.PostTagsRequest;
import com.campusync.backend.features.tags.api.dto.PostTagsResponse;
import com.campusync.backend.features.tags.api.dto.TagResponse;
import com.campusync.backend.features.tags.application.AddTagsToPostService;
import com.campusync.backend.features.tags.application.GetPostTagsService;
import com.campusync.backend.features.tags.application.RemoveTagsFromPostService;
import com.campusync.backend.features.tags.persistence.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/posts/{postId}/tags")
public class PostTagController {

    private final AddTagsToPostService addTagsToPostService;
    private final RemoveTagsFromPostService removeTagsFromPostService;
    private final GetPostTagsService getPostTagsService;

    public PostTagController(
            AddTagsToPostService addTagsToPostService,
            RemoveTagsFromPostService removeTagsFromPostService,
            GetPostTagsService getPostTagsService) {
        this.addTagsToPostService = addTagsToPostService;
        this.removeTagsFromPostService = removeTagsFromPostService;
        this.getPostTagsService = getPostTagsService;
    }

    @GetMapping
    public ResponseEntity<PostTagsResponse> getTags(@PathVariable UUID postId) {
        List<TagResponse> tags = getPostTagsService.execute(postId)
                .stream()
                .map(TagResponse::from)
                .toList();
        return ResponseEntity.ok(new PostTagsResponse("OK", tags));
    }

    @PostMapping
    public ResponseEntity<PostTagsResponse> addTags(
            @PathVariable UUID postId,
            @RequestBody @Valid PostTagsRequest request) {
        addTagsToPostService.execute(postId, request.slugs());
        List<TagResponse> tags = getPostTagsService.execute(postId)
                .stream()
                .map(TagResponse::from)
                .toList();
        return ResponseEntity.ok(new PostTagsResponse("Tags added", tags));
    }

    @DeleteMapping
    public ResponseEntity<PostTagsResponse> removeTags(
            @PathVariable UUID postId,
            @RequestBody @Valid PostTagsRequest request) {
        removeTagsFromPostService.execute(postId, request.slugs());
        List<TagResponse> tags = getPostTagsService.execute(postId)
                .stream()
                .map(TagResponse::from)
                .toList();
        return ResponseEntity.ok(new PostTagsResponse("Tags removed", tags));
    }
}
