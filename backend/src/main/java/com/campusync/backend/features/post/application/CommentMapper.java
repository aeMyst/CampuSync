package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.api.dto.CommentResponseDto;
import com.campusync.backend.features.post.persistence.PostComment;
import com.campusync.backend.features.user.persistence.User;

/** Converts a {@link PostComment} entity to a {@link CommentResponseDto}. */
final class CommentMapper {

    private CommentMapper() {
    }

    static CommentResponseDto toDto(PostComment comment, User author) {
        // lastName is nullable in the schema — omit the space when it's absent
        String authorName = author.getFirstName()
                + (author.getLastName() != null ? " " + author.getLastName() : "");
        return new CommentResponseDto(
                comment.getId(),
                comment.getPostId(),
                comment.getAuthorId(),
                authorName,
                author.getAvatarUrl(),
                comment.getParentCommentId(),
                comment.getContent(),
                comment.getCreatedAt()
        );
    }
}
