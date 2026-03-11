package com.campusync.backend.features.club.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.common.exceptions.MemberNotFoundException;
import com.campusync.backend.features.club.api.dto.RemoveClubMemberResponseDto;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.Club;
import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Removes a user from a club via soft-delete (sets unjoin_at).
 * Presidents cannot be directly removed — the torch must be passed first.
 * Permission: CLUB_PRESIDENT may remove CLUB_EXEC or CLUB_MEMBER; CLUB_EXEC may remove CLUB_MEMBER only; ADMIN bypasses.
 */
@Service
public class RemoveClubMemberService {

    private final ClubRepository clubRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final UserRepository userRepository;

    public RemoveClubMemberService(
            ClubRepository clubRepository,
            ClubMembershipRepository clubMembershipRepository,
            UserRepository userRepository
    ) {
        this.clubRepository = clubRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public RemoveClubMemberResponseDto remove(UUID clubId, UUID targetUserId, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        ClubMembership targetMembership = clubMembershipRepository
                .findByClubIdAndUserIdAndUnjoinAtIsNull(clubId, targetUserId)
                .orElseThrow(() -> new MemberNotFoundException("User is not an active member of the club"));

        if (targetMembership.getRole() == ClubMembershipRole.CLUB_PRESIDENT) {
            throw new IllegalArgumentException("Pass the president role to another member before removing them");
        }

        if (!isAllowed(caller, clubId, targetMembership.getRole())) {
            throw new InsufficientPermissionsException();
        }

        targetMembership.setUnjoinAt(LocalDateTime.now());
        clubMembershipRepository.save(targetMembership);

        return new RemoveClubMemberResponseDto(clubId, targetUserId);
    }

    private boolean isAllowed(User caller, UUID clubId, ClubMembershipRole targetRole) {
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }

        Optional<ClubMembership> callerMembership =
                clubMembershipRepository.findByClubIdAndUserIdAndUnjoinAtIsNull(clubId, caller.getUserId());

        if (callerMembership.isEmpty()) {
            return false;
        }

        ClubMembershipRole callerRole = callerMembership.get().getRole();

        return switch (callerRole) {
            case CLUB_PRESIDENT -> targetRole == ClubMembershipRole.CLUB_EXEC || targetRole == ClubMembershipRole.CLUB_MEMBER;
            case CLUB_EXEC -> targetRole == ClubMembershipRole.CLUB_MEMBER;
            case CLUB_MEMBER -> false;
        };
    }
}
