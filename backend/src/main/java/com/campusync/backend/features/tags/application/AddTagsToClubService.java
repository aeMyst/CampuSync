package com.campusync.backend.features.tags.application;

import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.club.persistence.ClubTag;
import com.campusync.backend.features.club.persistence.ClubTagRepository;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.tags.exceptions.TagNotFoundException;
import com.campusync.backend.features.tags.persistence.Tag;
import com.campusync.backend.features.tags.persistence.TagRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AddTagsToClubService {

    private final ClubRepository clubRepository;
    private final ClubTagRepository clubTagRepository;
    private final TagRepository tagRepository;

    public AddTagsToClubService(
            ClubRepository clubRepository,
            ClubTagRepository clubTagRepository,
            TagRepository tagRepository) {
        this.clubRepository = clubRepository;
        this.clubTagRepository = clubTagRepository;
        this.tagRepository = tagRepository;
    }

    @Transactional
    public void execute(UUID clubId, List<String> slugs) {
        if (!clubRepository.existsById(clubId)) {
            throw new ClubNotFoundException(clubId);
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

        Set<UUID> existingTagIds = clubTagRepository.findByClubId(clubId)
                .stream()
                .map(ct -> ct.getTag().getId())
                .collect(Collectors.toSet());

        List<ClubTag> toAdd = tags.stream()
                .filter(t -> !existingTagIds.contains(t.getId()))
                .map(t -> new ClubTag(UUID.randomUUID(), clubId, t))
                .toList();

        clubTagRepository.saveAll(toAdd);
    }
}
