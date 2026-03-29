package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.api.dto.CommentResponseDto;
import com.campusync.backend.features.post.persistence.PostComment;
import com.campusync.backend.features.post.persistence.PostCommentRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

/** Returns all comments for a given post, ordered by creation time ascending. */
@Service
public class GetCommentsService {

    private final PostCommentRepository postCommentRepository;
    private final UserRepository userRepository;

    public GetCommentsService(PostCommentRepository postCommentRepository, UserRepository userRepository) {
        this.postCommentRepository = postCommentRepository;
        this.userRepository = userRepository;
    }

    public List<CommentResponseDto> getComments(UUID postId) {
        List<PostComment> comments = postCommentRepository.findByPostIdOrderByCreatedAtAsc(postId);
        List<CommentResponseDto> result = new ArrayList<>(comments.size());
        for (PostComment comment : comments) {
            // Author lookup is intentionally per-comment rather than a batch join.
            // Comment volumes are expected to be low (<200 per post), so the extra
            // round-trips are acceptable here and keeps the query logic simple.
            User author = userRepository.findById(comment.getAuthorId()).orElse(null);
            // Skip comments whose author has since been deleted rather than surfacing
            // a broken/anonymous entry to the client.
            if (author != null) {
                result.add(CommentMapper.toDto(comment, author));
            }
        }
        return result;
    }
}
