package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.api.dto.AddReactionRequestDto;
import com.campusync.backend.features.post.api.dto.ReactionSummaryDto;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.exceptions.PostReactionAlreadyExistsException;
import com.campusync.backend.features.post.persistence.PostReaction;
import com.campusync.backend.features.post.persistence.PostReactionRepository;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Adds a reaction to a post and returns the updated summary. */
@Service
public class AddReactionService {

    private final PostRepository postRepository;
    private final PostReactionRepository postReactionRepository;
    private final UserRepository userRepository;
    private final GetReactionsService getReactionsService;

    public AddReactionService(
            PostRepository postRepository,
            PostReactionRepository postReactionRepository,
            UserRepository userRepository,
            GetReactionsService getReactionsService
    ) {
        this.postRepository = postRepository;
        this.postReactionRepository = postReactionRepository;
        this.userRepository = userRepository;
        this.getReactionsService = getReactionsService;
    }

    @Transactional
    public List<ReactionSummaryDto> add(UUID postId, AddReactionRequestDto request, String callerEmail) {
        postRepository.findById(postId)
                .orElseThrow(() -> new PostNotFoundException(postId));

        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        String emoji = request.emoji();

        if (postReactionRepository.existsByPostIdAndUserIdAndEmoji(postId, caller.getUserId(), emoji)) {
            throw new PostReactionAlreadyExistsException(postId, emoji);
        }

        PostReaction reaction = new PostReaction(
                UUID.randomUUID(),
                postId,
                caller.getUserId(),
                emoji,
                LocalDateTime.now()
        );
        postReactionRepository.save(reaction);

        // Return the full updated summary so the frontend can refresh its UI in one
        // round trip instead of issuing a separate GET after the POST.
        return getReactionsService.getReactions(postId, callerEmail);
    }
}
