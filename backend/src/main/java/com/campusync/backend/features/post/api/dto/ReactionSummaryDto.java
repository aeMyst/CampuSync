package com.campusync.backend.features.post.api.dto;

/**
 * Aggregated view of one emoji reaction type on a post.
 * {@code didReact} is scoped to the authenticated caller — true if they have
 * an active reaction with this emoji on the post.
 */
public record ReactionSummaryDto(
        String emoji,
        long count,
        boolean didReact
) {
}
