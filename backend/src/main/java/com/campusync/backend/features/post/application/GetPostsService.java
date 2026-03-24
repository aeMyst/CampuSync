package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.api.dto.PostResponseDto;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.post.persistence.PostStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Retrieves posts for an owner.
 * No permission check — any authenticated user may read posts.
 */
@Service
public class GetPostsService {

    private final PostRepository postRepository;

    public GetPostsService(PostRepository postRepository) {
        this.postRepository = postRepository;
    }

    @Transactional(readOnly = true)
    public List<PostResponseDto> getPosts(UUID ownerId, PostOwnerType ownerType, PostStatus status) {
        var posts = status != null
                ? postRepository.findByOwnerIdAndOwnerTypeAndStatus(ownerId, ownerType, status)
                : postRepository.findByOwnerIdAndOwnerType(ownerId, ownerType);

        return posts.stream()
                .map(PostMapper::toDto)
                .toList();
    }
}
