package com.campusync.backend.features.tags.application;

import com.campusync.backend.features.tags.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.tags.persistence.PostTag;
import com.campusync.backend.features.tags.persistence.PostTagRepository;
import com.campusync.backend.features.tags.persistence.Tag;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class GetPostTagsService {

    private final PostRepository postRepository;
    private final PostTagRepository postTagRepository;

    public GetPostTagsService(PostRepository postRepository, PostTagRepository postTagRepository) {
        this.postRepository = postRepository;
        this.postTagRepository = postTagRepository;
    }

    @Transactional(readOnly = true)
    public List<Tag> execute(UUID postId) {
        if (!postRepository.existsById(postId)) {
            throw new PostNotFoundException(postId);
        }

        return postTagRepository.findByPostId(postId)
                .stream()
                .map(PostTag::getTag)
                .toList();
    }
}