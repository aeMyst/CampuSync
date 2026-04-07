package com.campusync.backend.features.club.application;

import com.campusync.backend.features.club.api.dto.ClubMemberGrowthResponseDto;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.club.persistence.ClubRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Returns how many active CLUB_MEMBER memberships joined on or after the rolling cutoff for a club. */
@Service
public class GetClubMemberGrowthService {

    private final ClubRepository clubRepository;
    private final ClubMembershipRepository clubMembershipRepository;

    public GetClubMemberGrowthService(
            ClubRepository clubRepository,
            ClubMembershipRepository clubMembershipRepository
    ) {
        this.clubRepository = clubRepository;
        this.clubMembershipRepository = clubMembershipRepository;
    }

    @Transactional(readOnly = true)
    public ClubMemberGrowthResponseDto execute(UUID clubId, int days) {
        clubRepository.findById(clubId).orElseThrow(() -> new ClubNotFoundException(clubId));

        LocalDateTime cutoff = LocalDateTime.now().minusDays(days);
        List<ClubMembership> results = clubMembershipRepository
                .findByClubIdAndRoleAndJoinAtGreaterThanEqualAndUnjoinAtIsNull(
                        clubId, ClubMembershipRole.CLUB_MEMBER, cutoff);

        return new ClubMemberGrowthResponseDto(results.size());
    }
}
