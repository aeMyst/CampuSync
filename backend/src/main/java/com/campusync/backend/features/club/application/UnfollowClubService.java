package com.campusync.backend.features.club.application;

import org.springframework.stereotype.Service;

import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.user.persistence.UserRepository;

/**
 * Allows an authenticated user to unfollow a club when they are CLUB_MEMBER
 */
@Service
public class UnfollowClubService {

    private final ClubRepository clubRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final UserRepository userRepository;

    public UnfollowClubService(
            ClubRepository clubRepository,
            ClubMembershipRepository clubMembershipRepository,
            UserRepository userRepository
    ) {
        this.clubRepository = clubRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.userRepository = userRepository;
    }

}
