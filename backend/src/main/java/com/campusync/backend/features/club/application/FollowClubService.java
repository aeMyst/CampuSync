package com.campusync.backend.features.club.application;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campusync.backend.common.exceptions.MemberAlreadyExistsException;
import com.campusync.backend.features.club.api.dto.ClubFollowersResponseDto;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;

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

    @Transactional
    public ClubFollowersResponseDto follow(UUID clubId, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        if (clubMembershipRepository.existsByClubIdAndUserIdAndUnjoinAtIsNull(clubId, caller.getUserId())) {
            throw new MemberAlreadyExistsException("User is already a member of the club");
        }

        ClubMembership membership = new ClubMembership(
                UUID.randomUUID(),
                clubId,
                caller.getUserId(),
                ClubMembershipRole.CLUB_MEMBER,
                LocalDateTime.now()
        );
        clubMembershipRepository.save(membership);

        return new ClubFollowersResponseDto(List.of(), 1);
    }
}
