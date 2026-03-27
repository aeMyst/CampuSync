package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.api.dto.CommentResponseDto;
import com.campusync.backend.features.post.api.dto.CreateCommentRequestDto;
import com.campusync.backend.features.post.exceptions.CommentNotFoundException;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.persistence.PostComment;
import com.campusync.backend.features.post.persistence.PostCommentRepository;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.time.LocalDateTime;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Creates a new comment on a post. Any authenticated user may comment. */
@Service
public class CreateCommentService {

    private final PostCommentRepository postCommentRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;

    public CreateCommentService(
            PostCommentRepository postCommentRepository,
            PostRepository postRepository,
            UserRepository userRepository
    ) {
        this.postCommentRepository = postCommentRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CommentResponseDto create(UUID postId, CreateCommentRequestDto request, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        if (!postRepository.existsById(postId)) {
            throw new PostNotFoundException(postId);
        }

        UUID parentCommentId = request.parentCommentId();
        if (parentCommentId != null) {
            PostComment parent = postCommentRepository.findById(parentCommentId)
                    .orElseThrow(() -> new CommentNotFoundException(parentCommentId));
            // Enforce the single-level nesting rule: the referenced parent must itself
            // be a top-level comment. Checking the parent's parentCommentId is the
            // simplest way to detect a second-level nesting attempt without extra schema.
            if (parent.getParentCommentId() != null) {
                throw new IllegalArgumentException("Cannot reply to a reply");
            }
        }

        PostComment comment = new PostComment(
                UUID.randomUUID(),
                postId,
                caller.getUserId(),
                parentCommentId,
                request.content(),
                LocalDateTime.now()
        );

        PostComment saved = postCommentRepository.save(comment);
        return CommentMapper.toDto(saved, caller);
    }
}
