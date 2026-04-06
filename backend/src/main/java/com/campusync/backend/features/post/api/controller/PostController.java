package com.campusync.backend.features.post.api.controller;

import com.campusync.backend.features.post.api.dto.PostResponseDto;
import com.campusync.backend.features.post.application.GetPostByIdService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/posts")
@SecurityRequirement(name = "bearerAuth")
public class PostController {

    private final GetPostByIdService getPostByIdService;

    public PostController(GetPostByIdService getPostByIdService) {
        this.getPostByIdService = getPostByIdService;
    }

    @GetMapping("/{postId}")
    @Operation(summary = "Get a single post by ID")
    public ResponseEntity<PostResponseDto> getById(@PathVariable UUID postId) {
        return ResponseEntity.ok(getPostByIdService.getById(postId));
    }
}