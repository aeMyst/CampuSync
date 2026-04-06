package com.campusync.backend.features.club.application;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.common.exceptions.MemberNotFoundException;
import com.campusync.backend.features.club.api.dto.ClubFollowersResponseDto;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.user.persistence.User;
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

    @Transactional
    public ClubFollowersResponseDto unfollow(UUID clubId, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        ClubMembership membership = clubMembershipRepository
                .findByClubIdAndUserIdAndUnjoinAtIsNull(clubId, caller.getUserId())
                .orElseThrow(() -> new MemberNotFoundException("User is not an active member of this club"));

        ClubMembershipRole role = membership.getRole();
        if (role == ClubMembershipRole.CLUB_EXEC || role == ClubMembershipRole.CLUB_PRESIDENT) {
            throw new InsufficientPermissionsException();
        }

        membership.setUnjoinAt(LocalDateTime.now());
        clubMembershipRepository.save(membership);

        return new ClubFollowersResponseDto(List.of(), 0);
    }
}
