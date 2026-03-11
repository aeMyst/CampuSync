package com.campusync.backend.features.club.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.club.api.dto.TransferPresidentRequestDto;
import com.campusync.backend.features.club.api.dto.TransferPresidentResponseDto;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.Club;
import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.su.persistence.SuMembership;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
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
 * Transfers the CLUB_PRESIDENT role to another user.
 * Allowed by: the current CLUB_PRESIDENT, any ADMIN, or an active SU_EXEC / SU_PRESIDENT
 * of the club's Student Union.
 */
@Service
public class TransferPresidentService {

    private final ClubRepository clubRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final UserRepository userRepository;
    private final SuMembershipRepository suMembershipRepository;

    public TransferPresidentService(
            ClubRepository clubRepository,
            ClubMembershipRepository clubMembershipRepository,
            UserRepository userRepository,
            SuMembershipRepository suMembershipRepository
    ) {
        this.clubRepository = clubRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.userRepository = userRepository;
        this.suMembershipRepository = suMembershipRepository;
    }

    @Transactional
    public TransferPresidentResponseDto transfer(UUID clubId, String callerEmail, TransferPresidentRequestDto request) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        if (!hasPermission(caller, club)) {
            throw new InsufficientPermissionsException();
        }

        // Deactivate existing president memberships
        List<ClubMembership> currentPresidents = clubMembershipRepository
                .findByClubIdAndRoleAndUnjoinAtIsNull(clubId, ClubMembershipRole.CLUB_PRESIDENT);
        LocalDateTime now = LocalDateTime.now();
        for (ClubMembership president : currentPresidents) {
            president.setUnjoinAt(now);
            clubMembershipRepository.save(president);
        }

        // Assign new president
        ClubMembership newPresident = new ClubMembership(
                UUID.randomUUID(),
                clubId,
                request.newPresidentUserId(),
                ClubMembershipRole.CLUB_PRESIDENT,
                now
        );
        ClubMembership saved = clubMembershipRepository.save(newPresident);

        return new TransferPresidentResponseDto(
                saved.getId(),
                saved.getClubId(),
                saved.getUserId(),
                saved.getRole()
        );
    }

    /** ADMIN always passes; then we check club-level president role before falling back to SU-level authority. */
    private boolean hasPermission(User caller, Club club) {
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }
        // Check if caller is active CLUB_PRESIDENT of this club
        Optional<ClubMembership> callerMembership = clubMembershipRepository
                .findByClubIdAndUserIdAndUnjoinAtIsNull(club.getId(), caller.getUserId());
        if (callerMembership.isPresent() && callerMembership.get().getRole() == ClubMembershipRole.CLUB_PRESIDENT) {
            return true;
        }
        // Check if caller is SU_EXEC or SU_PRESIDENT of the club's student union
        Optional<SuMembership> suMembership = suMembershipRepository
                .findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(club.getStudentUnionId(), caller.getUserId());
        return suMembership
                .map(m -> m.getRole() == SuMembershipRole.SU_EXEC || m.getRole() == SuMembershipRole.SU_PRESIDENT)
                .orElse(false);
    }
}
