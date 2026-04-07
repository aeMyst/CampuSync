package com.campusync.backend.features.post.api.controller;

import com.campusync.backend.features.post.api.dto.RsvpCountResponseDto;
import com.campusync.backend.features.post.api.dto.UserRsvpsResponseDto;
import com.campusync.backend.features.post.application.PostRsvpService;
import com.campusync.backend.features.post.persistence.PostRsvpRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@SecurityRequirement(name = "bearerAuth")
public class PostRsvpController {

    private final PostRsvpService postRsvpService;
    private final UserRepository userRepository;

    public PostRsvpController(PostRsvpService postRsvpService, UserRepository userRepository) {
        this.postRsvpService = postRsvpService;
        this.userRepository = userRepository;
    }

    @PostMapping("/api/posts/{id}/rsvp")
    @Operation(summary = "RSVP to a club post event")
    public ResponseEntity<Void> rsvp(@PathVariable("id") UUID postId, @AuthenticationPrincipal String email) {
        UUID userId = requireUserId(email);
        postRsvpService.rsvp(userId, postId);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @DeleteMapping("/api/posts/{id}/rsvp")
    @Operation(summary = "Remove RSVP from a club post event")
    public ResponseEntity<Void> unrsvp(@PathVariable("id") UUID postId, @AuthenticationPrincipal String email) {
        UUID userId = requireUserId(email);
        postRsvpService.unrsvp(userId, postId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/posts/{id}/rsvp/count")
    @Operation(summary = "Get RSVP count for a post")
    public ResponseEntity<RsvpCountResponseDto> getRsvpCount(@PathVariable("id") UUID postId) {
        return ResponseEntity.ok(postRsvpService.getRsvpCount(postId));
    }

    @GetMapping("/api/users/me/rsvps")
    @Operation(summary = "Get current user's RSVPed post IDs")
    public ResponseEntity<UserRsvpsResponseDto> getMyRsvps(@AuthenticationPrincipal String email) {
        UUID userId = requireUserId(email);
        return ResponseEntity.ok(postRsvpService.getUserRsvpedPostIds(userId));
    }

    @GetMapping("/api/posts/{id}/rsvp/attendees")
    @Operation(summary = "Get attendees for a post RSVP list (exec/president only)")
    public ResponseEntity<List<PostRsvpRepository.RsvpAttendeeDto>> getAttendees(
            @PathVariable("id") UUID postId,
            @AuthenticationPrincipal String email
    ) {
        UUID userId = requireUserId(email);
        return ResponseEntity.ok(postRsvpService.getAttendees(userId, postId));
    }

    @GetMapping("/api/clubs/{id}/posts/top-rsvp")
    @Operation(summary = "Get top RSVPed posts for a club (exec/president only)")
    public ResponseEntity<List<PostRsvpRepository.TopRsvpPostDto>> getTopRsvpPostsForClub(
            @PathVariable("id") UUID clubId,
            @AuthenticationPrincipal String email
    ) {
        UUID userId = requireUserId(email);
        return ResponseEntity.ok(postRsvpService.getTopRsvpPostsForClub(userId, clubId));
    }

    private UUID requireUserId(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));
        return user.getUserId();
    }
}
