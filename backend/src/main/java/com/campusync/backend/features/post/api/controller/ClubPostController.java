package com.campusync.backend.features.post.api.controller;

import com.campusync.backend.features.post.api.dto.CreatePostRequestDto;
import com.campusync.backend.features.post.api.dto.PostResponseDto;
import com.campusync.backend.features.post.api.dto.UpdatePostRequestDto;
import com.campusync.backend.features.post.application.CreatePostService;
import com.campusync.backend.features.post.application.DeletePostService;
import com.campusync.backend.features.post.application.GetPostsService;
import com.campusync.backend.features.post.application.UpdatePostService;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostStatus;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Thin facade for Club-scoped post endpoints. All operations delegate to shared post services. */
@RestController
@RequestMapping("/api/clubs/{clubId}/posts")
public class ClubPostController {

    private final CreatePostService createPostService;
    private final UpdatePostService updatePostService;
    private final DeletePostService deletePostService;
    private final GetPostsService getPostsService;

    public ClubPostController(
            CreatePostService createPostService,
            UpdatePostService updatePostService,
            DeletePostService deletePostService,
            GetPostsService getPostsService
    ) {
        this.createPostService = createPostService;
        this.updatePostService = updatePostService;
        this.deletePostService = deletePostService;
        this.getPostsService = getPostsService;
    }

    @GetMapping
    @Operation(summary = "List posts for a Club", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<PostResponseDto>> list(
            @PathVariable UUID clubId,
            @RequestParam(required = false) PostStatus status
    ) {
        return ResponseEntity.ok(getPostsService.getPosts(clubId, PostOwnerType.CLUB, status));
    }

    @PostMapping
    @Operation(summary = "Create a post for a Club (Club Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<PostResponseDto> create(
            @PathVariable UUID clubId,
            @Valid @RequestBody CreatePostRequestDto request,
            Principal principal
    ) {
        PostResponseDto response = createPostService.create(clubId, PostOwnerType.CLUB, request, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a post in a Club", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<PostResponseDto> update(
            @PathVariable UUID clubId,
            @PathVariable UUID id,
            @RequestBody UpdatePostRequestDto request,
            Principal principal
    ) {
        return ResponseEntity.ok(updatePostService.update(id, request, principal.getName()));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a post in a Club", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> delete(
            @PathVariable UUID clubId,
            @PathVariable UUID id,
            Principal principal
    ) {
        deletePostService.delete(id, principal.getName());
        return ResponseEntity.noContent().build();
    }
}
