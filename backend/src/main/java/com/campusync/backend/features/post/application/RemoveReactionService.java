package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.exceptions.PostReactionNotFoundException;
import com.campusync.backend.features.post.persistence.PostReaction;
import com.campusync.backend.features.post.persistence.PostReactionRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Removes a reaction from a post. Returns 204 — callers re-fetch if needed. */
@Service
public class RemoveReactionService {

    private final PostReactionRepository postReactionRepository;
    private final UserRepository userRepository;

    public RemoveReactionService(
            PostReactionRepository postReactionRepository,
            UserRepository userRepository
    ) {
        this.postReactionRepository = postReactionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void remove(UUID postId, String emoji, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        PostReaction reaction = postReactionRepository
                .findByPostIdAndUserIdAndEmoji(postId, caller.getUserId(), emoji)
                .orElseThrow(() -> new PostReactionNotFoundException(postId, emoji));

        postReactionRepository.delete(reaction);
    }
}
