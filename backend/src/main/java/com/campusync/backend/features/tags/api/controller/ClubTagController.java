package com.campusync.backend.features.tags.api.controller;

import com.campusync.backend.features.tags.api.dto.PostTagsRequest;
import com.campusync.backend.features.tags.api.dto.PostTagsResponse;
import com.campusync.backend.features.tags.api.dto.TagResponse;
import com.campusync.backend.features.tags.application.AddTagsToClubService;
import com.campusync.backend.features.tags.application.GetClubTagsService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/clubs/{clubId}/tags")
public class ClubTagController {

    private final AddTagsToClubService addTagsToClubService;
    private final GetClubTagsService getClubTagsService;

    public ClubTagController(
            AddTagsToClubService addTagsToClubService,
            GetClubTagsService getClubTagsService) {
        this.addTagsToClubService = addTagsToClubService;
        this.getClubTagsService = getClubTagsService;
    }

    @GetMapping
    public ResponseEntity<PostTagsResponse> getTags(@PathVariable UUID clubId) {
        List<TagResponse> tags = getClubTagsService.execute(clubId)
                .stream()
                .map(TagResponse::from)
                .toList();
        return ResponseEntity.ok(new PostTagsResponse("OK", tags));
    }

    @PostMapping
    public ResponseEntity<PostTagsResponse> addTags(
            @PathVariable UUID clubId,
            @RequestBody @Valid PostTagsRequest request) {
        addTagsToClubService.execute(clubId, request.slugs());
        List<TagResponse> tags = getClubTagsService.execute(clubId)
                .stream()
                .map(TagResponse::from)
                .toList();
        return ResponseEntity.ok(new PostTagsResponse("Tags added", tags));
    }
}
