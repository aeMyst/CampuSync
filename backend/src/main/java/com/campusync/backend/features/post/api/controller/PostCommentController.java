package com.campusync.backend.features.post.api.controller;

import com.campusync.backend.features.post.api.dto.CommentResponseDto;
import com.campusync.backend.features.post.api.dto.CreateCommentRequestDto;
import com.campusync.backend.features.post.application.CreateCommentService;
import com.campusync.backend.features.post.application.DeleteCommentService;
import com.campusync.backend.features.post.application.GetCommentsService;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Flat comment endpoints scoped to a specific post. */
@RestController
@RequestMapping("/api/posts/{postId}/comments")
public class PostCommentController {

    private final GetCommentsService getCommentsService;
    private final CreateCommentService createCommentService;
    private final DeleteCommentService deleteCommentService;

    public PostCommentController(
            GetCommentsService getCommentsService,
            CreateCommentService createCommentService,
            DeleteCommentService deleteCommentService
    ) {
        this.getCommentsService = getCommentsService;
        this.createCommentService = createCommentService;
        this.deleteCommentService = deleteCommentService;
    }

    @GetMapping
    @Operation(summary = "List comments for a post", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<CommentResponseDto>> list(@PathVariable UUID postId) {
        return ResponseEntity.ok(getCommentsService.getComments(postId));
    }

    @PostMapping
    @Operation(summary = "Add a comment to a post", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<CommentResponseDto> create(
            @PathVariable UUID postId,
            @Valid @RequestBody CreateCommentRequestDto request,
            Principal principal
    ) {
        CommentResponseDto response = createCommentService.create(postId, request, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{commentId}")
    @Operation(summary = "Delete a comment (author, Club/SU Exec/President, or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> delete(
            @PathVariable UUID postId,
            @PathVariable UUID commentId,
            Principal principal
    ) {
        // postId is part of the URL for REST consistency but the service only
        // needs commentId — it resolves the parent post from the comment itself.
        deleteCommentService.delete(commentId, principal.getName());
        return ResponseEntity.noContent().build();
    }
}
