package com.campusync.backend.features.post.api.controller;

import com.campusync.backend.features.post.api.dto.PostResponseDto;
import com.campusync.backend.features.post.application.GetFeedService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.security.Principal;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users/me/feed")
@SecurityRequirement(name = "bearerAuth")
public class FeedController {

    private final GetFeedService getFeedService;

    public FeedController(GetFeedService getFeedService) {
        this.getFeedService = getFeedService;
    }

    @GetMapping
    @Operation(summary = "Get the authenticated user's club post feed")
    public ResponseEntity<List<PostResponseDto>> getFeed(Principal principal) {
        return ResponseEntity.ok(getFeedService.getFeed(principal.getName()));
    }
}