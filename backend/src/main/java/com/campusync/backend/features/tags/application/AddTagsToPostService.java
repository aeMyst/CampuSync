package com.campusync.backend.features.tags.application;

import com.campusync.backend.features.tags.exceptions.PostNotFoundException;
import com.campusync.backend.features.tags.exceptions.TagNotFoundException;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.tags.persistence.PostTag;
import com.campusync.backend.features.tags.persistence.PostTagRepository;
import com.campusync.backend.features.tags.persistence.Tag;
import com.campusync.backend.features.tags.persistence.TagRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AddTagsToPostService {

    private final PostRepository postRepository;
    private final PostTagRepository postTagRepository;
    private final TagRepository tagRepository;

    public AddTagsToPostService(
            PostRepository postRepository,
            PostTagRepository postTagRepository,
            TagRepository tagRepository) {
        this.postRepository = postRepository;
        this.postTagRepository = postTagRepository;
        this.tagRepository = tagRepository;
    }

    @Transactional
    public void execute(UUID postId, List<String> slugs) {
        if (!postRepository.existsById(postId)) {
            throw new PostNotFoundException(postId);
        }

        List<Tag> tags = tagRepository.findBySlugIn(slugs);

        if (tags.size() != slugs.size()) {
            Set<String> foundSlugs = tags.stream()
                    .map(Tag::getSlug)
                    .collect(Collectors.toSet());
            List<String> missing = slugs.stream()
                    .filter(s -> !foundSlugs.contains(s))
                    .toList();
            throw new TagNotFoundException(missing);
        }

        Set<UUID> existingTagIds = postTagRepository.findByPostId(postId)
                .stream()
                .map(pt -> pt.getTag().getId())
                .collect(Collectors.toSet());

        List<PostTag> toAdd = tags.stream()
                .filter(t -> !existingTagIds.contains(t.getId()))
                .map(t -> new PostTag(UUID.randomUUID(), postId, t))
                .toList();

        postTagRepository.saveAll(toAdd);
    }
}