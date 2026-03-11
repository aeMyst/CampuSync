package com.campusync.backend.features.club.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.common.exceptions.MemberAlreadyExistsException;
import com.campusync.backend.common.exceptions.MemberNotFoundException;
import com.campusync.backend.features.club.api.dto.AddClubMemberRequestDto;
import com.campusync.backend.features.club.api.dto.AddClubMemberResponseDto;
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
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Adds a user to a club with the specified role.
 * Permission: CLUB_PRESIDENT may add any role; CLUB_EXEC may add CLUB_MEMBER only; ADMIN bypasses all checks.
 * Torch-passing: adding a user as CLUB_PRESIDENT demotes the current president to CLUB_EXEC in-place.
 */
@Service
public class AddClubMemberService {

    private final ClubRepository clubRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final UserRepository userRepository;

    public AddClubMemberService(
            ClubRepository clubRepository,
            ClubMembershipRepository clubMembershipRepository,
            UserRepository userRepository
    ) {
        this.clubRepository = clubRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public AddClubMemberResponseDto add(UUID clubId, AddClubMemberRequestDto request, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        User target = userRepository.findById(request.userId())
                .orElseThrow(() -> new MemberNotFoundException("User not found: " + request.userId()));

        if (!isAllowed(caller, clubId, request.role())) {
            throw new InsufficientPermissionsException();
        }

        if (clubMembershipRepository.existsByClubIdAndUserIdAndUnjoinAtIsNull(clubId, target.getUserId())) {
            throw new MemberAlreadyExistsException("User is already a member of the club");
        }

        // Torch-passing: demote current president to CLUB_EXEC before granting new one
        if (request.role() == ClubMembershipRole.CLUB_PRESIDENT) {
            List<ClubMembership> currentPresidents = clubMembershipRepository
                    .findByClubIdAndRoleAndUnjoinAtIsNull(clubId, ClubMembershipRole.CLUB_PRESIDENT);
            for (ClubMembership president : currentPresidents) {
                president.setRole(ClubMembershipRole.CLUB_EXEC);
                clubMembershipRepository.save(president);
            }
        }

        ClubMembership membership = new ClubMembership(
                UUID.randomUUID(),
                clubId,
                target.getUserId(),
                request.role(),
                LocalDateTime.now()
        );
        clubMembershipRepository.save(membership);

        return new AddClubMemberResponseDto(clubId, target.getUserId(), request.role());
    }

    private boolean isAllowed(User caller, UUID clubId, ClubMembershipRole requestedRole) {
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
            case CLUB_PRESIDENT -> true;
            case CLUB_EXEC -> requestedRole == ClubMembershipRole.CLUB_MEMBER;
            case CLUB_MEMBER -> false;
        };
    }
}
