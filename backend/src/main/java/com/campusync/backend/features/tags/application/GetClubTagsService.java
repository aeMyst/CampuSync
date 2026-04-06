package com.campusync.backend.features.tags.application;

import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.club.persistence.ClubTag;
import com.campusync.backend.features.club.persistence.ClubTagRepository;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.tags.persistence.Tag;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class GetClubTagsService {

    private final ClubRepository clubRepository;
    private final ClubTagRepository clubTagRepository;

    public GetClubTagsService(ClubRepository clubRepository, ClubTagRepository clubTagRepository) {
        this.clubRepository = clubRepository;
        this.clubTagRepository = clubTagRepository;
    }

    @Transactional(readOnly = true)
    public List<Tag> execute(UUID clubId) {
        if (!clubRepository.existsById(clubId)) {
            throw new ClubNotFoundException(clubId);
        }

        return clubTagRepository.findByClubId(clubId)
                .stream()
                .map(ClubTag::getTag)
                .toList();
    }
}
