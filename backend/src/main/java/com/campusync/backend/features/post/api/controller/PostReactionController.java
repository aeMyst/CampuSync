package com.campusync.backend.features.post.api.controller;

import com.campusync.backend.features.post.api.dto.AddReactionRequestDto;
import com.campusync.backend.features.post.api.dto.ReactionSummaryDto;
import com.campusync.backend.features.post.application.AddReactionService;
import com.campusync.backend.features.post.application.GetReactionsService;
import com.campusync.backend.features.post.application.RemoveReactionService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Reaction endpoints scoped to a specific post. */
@RestController
@RequestMapping("/api/posts/{postId}/reactions")
public class PostReactionController {

    private final GetReactionsService getReactionsService;
    private final AddReactionService addReactionService;
    private final RemoveReactionService removeReactionService;

    public PostReactionController(
            GetReactionsService getReactionsService,
            AddReactionService addReactionService,
            RemoveReactionService removeReactionService
    ) {
        this.getReactionsService = getReactionsService;
        this.addReactionService = addReactionService;
        this.removeReactionService = removeReactionService;
    }

    @GetMapping
    @Operation(summary = "Get grouped reaction summary for a post", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<ReactionSummaryDto>> list(
            @PathVariable UUID postId,
            Principal principal
    ) {
        return ResponseEntity.ok(getReactionsService.getReactions(postId, principal.getName()));
    }

    @PostMapping
    @Operation(summary = "Add a reaction to a post", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<ReactionSummaryDto>> add(
            @PathVariable UUID postId,
            @Valid @RequestBody AddReactionRequestDto request,
            Principal principal
    ) {
        List<ReactionSummaryDto> summary = addReactionService.add(postId, request, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(summary);
    }

    // emoji is passed as a query param rather than a path segment because URL-encoding
    // multi-byte emoji characters in a path is error-prone across HTTP clients and proxies.
    @DeleteMapping
    @Operation(summary = "Remove a reaction from a post", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> remove(
            @PathVariable UUID postId,
            @RequestParam String emoji,
            Principal principal
    ) {
        removeReactionService.remove(postId, emoji, principal.getName());
        return ResponseEntity.noContent().build();
    }
}
