package com.campusync.backend.features.user.application;

import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import com.campusync.backend.features.su.persistence.SuMembership;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.user.api.dto.ClubMembershipEntry;
import com.campusync.backend.features.user.api.dto.SuMembershipEntry;
import com.campusync.backend.features.user.api.dto.UserMembershipsResponse;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.List;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/** Returns all active club and SU memberships for the authenticated user. */
@Service
public class GetUserMembershipsService {

    private final UserRepository userRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final ClubRepository clubRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final StudentUnionRepository studentUnionRepository;

    public GetUserMembershipsService(
            UserRepository userRepository,
            ClubMembershipRepository clubMembershipRepository,
            ClubRepository clubRepository,
            SuMembershipRepository suMembershipRepository,
            StudentUnionRepository studentUnionRepository
    ) {
        this.userRepository = userRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.clubRepository = clubRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.studentUnionRepository = studentUnionRepository;
    }

    public UserMembershipsResponse execute(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));

        List<ClubMembershipEntry> clubEntries = clubMembershipRepository
                .findByUserIdAndUnjoinAtIsNull(user.getUserId())
                .stream()
                .map(this::toClubEntry)
                .toList();

        List<SuMembershipEntry> suEntries = suMembershipRepository
                .findByUserIdAndUnjoinAtIsNull(user.getUserId())
                .stream()
                .map(this::toSuEntry)
                .toList();

        return new UserMembershipsResponse(clubEntries, suEntries);
    }

    private ClubMembershipEntry toClubEntry(ClubMembership membership) {
        String clubName = clubRepository.findById(membership.getClubId())
                .map(club -> club.getName())
                .orElse("Unknown Club");
        return new ClubMembershipEntry(membership.getClubId(), clubName, membership.getRole().name());
    }

    private SuMembershipEntry toSuEntry(SuMembership membership) {
        String suName = studentUnionRepository.findById(membership.getStudentUnionId())
                .map(su -> su.getName())
                .orElse("Unknown Student Union");
        return new SuMembershipEntry(membership.getStudentUnionId(), suName, membership.getRole().name());
    }
}
