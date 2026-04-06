package com.campusync.backend.features.club.application;

import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import org.springframework.stereotype.Service;

/**
 * Allows an authenticated user to follow a club by joining as CLUB_MEMBER
 */
@Service
public class FollowClubService {

    private final ClubRepository clubRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final UserRepository userRepository;

    public FollowClubService(
            ClubRepository clubRepository,
            ClubMembershipRepository clubMembershipRepository,
            UserRepository userRepository
    ) {
        this.clubRepository = clubRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.userRepository = userRepository;
    }

}
