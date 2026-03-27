package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.api.dto.ReactionSummaryDto;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.persistence.PostReaction;
import com.campusync.backend.features.post.persistence.PostReactionRepository;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Returns a grouped reaction summary for a post, with per-caller didReact flags. */
@Service
public class GetReactionsService {

    private final PostRepository postRepository;
    private final PostReactionRepository postReactionRepository;
    private final UserRepository userRepository;

    public GetReactionsService(
            PostRepository postRepository,
            PostReactionRepository postReactionRepository,
            UserRepository userRepository
    ) {
        this.postRepository = postRepository;
        this.postReactionRepository = postReactionRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ReactionSummaryDto> getReactions(UUID postId, String callerEmail) {
        postRepository.findById(postId)
                .orElseThrow(() -> new PostNotFoundException(postId));

        UUID callerId = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail))
                .getUserId();

        List<PostReaction> reactions = postReactionRepository.findByPostId(postId);

        // Group all reactions for this post by emoji in a single pass, then project
        // each group into a summary. This avoids a query-per-emoji round trip.
        Map<String, List<PostReaction>> byEmoji = reactions.stream()
                .collect(Collectors.groupingBy(PostReaction::getEmoji));

        return byEmoji.entrySet().stream()
                .map(entry -> {
                    String emoji = entry.getKey();
                    List<PostReaction> group = entry.getValue();
                    // Scan within the already-loaded group — no extra DB query per emoji.
                    boolean didReact = group.stream().anyMatch(r -> r.getUserId().equals(callerId));
                    return new ReactionSummaryDto(emoji, group.size(), didReact);
                })
                .toList();
    }
}
