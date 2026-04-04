package com.campusync.backend.features.club.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.common.exceptions.MemberNotFoundException;
import com.campusync.backend.features.club.api.dto.UpdateClubMemberRoleRequestDto;
import com.campusync.backend.features.club.api.dto.UpdateClubMemberRoleResponseDto;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Updates the role of an existing active club member.
 *
 * <p>Permission rules mirror {@link AddClubMemberService}:
 * <ul>
 *   <li>ADMIN — always allowed</li>
 *   <li>CLUB_PRESIDENT — may assign any role</li>
 *   <li>CLUB_EXEC — may only promote/demote to CLUB_MEMBER</li>
 *   <li>CLUB_MEMBER — not allowed</li>
 * </ul>
 *
 * Torch-passing: promoting a user to CLUB_PRESIDENT demotes the
 * current president to CLUB_EXEC, same as {@link AddClubMemberService}.
 * A member cannot change their own role.
 */
@Service
public class UpdateClubMemberRoleService {

    private final ClubRepository clubRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final UserRepository userRepository;

    public UpdateClubMemberRoleService(
            ClubRepository clubRepository,
            ClubMembershipRepository clubMembershipRepository,
            UserRepository userRepository
    ) {
        this.clubRepository = clubRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public UpdateClubMemberRoleResponseDto updateRole(
            UUID clubId,
            UUID targetUserId,
            UpdateClubMemberRoleRequestDto request,
            String callerEmail
    ) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        // Prevent self-role-change
        if (caller.getUserId().equals(targetUserId)) {
            throw new IllegalArgumentException("You cannot change your own role");
        }

        if (!isAllowed(caller, clubId, request.role())) {
            throw new InsufficientPermissionsException();
        }

        ClubMembership targetMembership = clubMembershipRepository
                .findByClubIdAndUserIdAndUnjoinAtIsNull(clubId, targetUserId)
                .orElseThrow(() -> new MemberNotFoundException("User is not an active member of this club"));

        // Torch-passing: demote current president to CLUB_EXEC before granting new one
        if (request.role() == ClubMembershipRole.CLUB_PRESIDENT) {
            List<ClubMembership> currentPresidents = clubMembershipRepository
                    .findByClubIdAndRoleAndUnjoinAtIsNull(clubId, ClubMembershipRole.CLUB_PRESIDENT);
            for (ClubMembership president : currentPresidents) {
                president.setRole(ClubMembershipRole.CLUB_EXEC);
                clubMembershipRepository.save(president);
            }
        }

        targetMembership.setRole(request.role());
        clubMembershipRepository.save(targetMembership);

        return new UpdateClubMemberRoleResponseDto(clubId, targetUserId, request.role());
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

        return switch (callerMembership.get().getRole()) {
            case CLUB_PRESIDENT -> true;
            case CLUB_EXEC -> requestedRole == ClubMembershipRole.CLUB_MEMBER;
            case CLUB_MEMBER -> false;
        };
    }
}