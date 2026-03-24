package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.api.dto.PostPhotoResponseDto;
import com.campusync.backend.features.post.persistence.PostPhotoRepository;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.persistence.PostRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Returns all photos for a post, ordered by sequence ascending.
 * No permission check — any authenticated user may read photos.
 */
@Service
public class GetPostPhotosService {

    private final PostRepository postRepository;
    private final PostPhotoRepository postPhotoRepository;

    public GetPostPhotosService(PostRepository postRepository, PostPhotoRepository postPhotoRepository) {
        this.postRepository = postRepository;
        this.postPhotoRepository = postPhotoRepository;
    }

    @Transactional(readOnly = true)
    public List<PostPhotoResponseDto> getPhotos(UUID postId) {
        postRepository.findById(postId)
                .orElseThrow(() -> new PostNotFoundException(postId));

        return postPhotoRepository.findByPostIdOrderBySequenceAsc(postId)
                .stream()
                .map(p -> new PostPhotoResponseDto(p.getId(), p.getPostId(), p.getUrl(), p.getSequence(), p.getCreatedAt()))
                .toList();
    }
}
