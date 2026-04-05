package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.api.dto.PostResponseDto;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.persistence.PostRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Fetches a single post by ID regardless of owner. Any authenticated user may read. */
@Service
public class GetPostByIdService {

    private final PostRepository postRepository;

    public GetPostByIdService(PostRepository postRepository) {
        this.postRepository = postRepository;
    }

    @Transactional(readOnly = true)
    public PostResponseDto getById(UUID postId) {
        return postRepository.findById(postId)
                .map(PostMapper::toDto)
                .orElseThrow(() -> new PostNotFoundException(postId));
    }
}