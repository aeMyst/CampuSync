package com.campusync.backend.features.club.application;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.activity.application.ActivityLogService;
import com.campusync.backend.features.activity.persistence.ActivityType;
import com.campusync.backend.features.club.api.dto.DenyClubRequestDto;
import com.campusync.backend.features.club.api.dto.DenyClubResponseDto;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.Club;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.su.persistence.SuMembership;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles club denial. Caller must be an ADMIN or an active SU_EXEC / SU_PRESIDENT
 * of the Student Union that owns the club. The denial reason is persisted on the club record.
 */
@Service
public class DenyClubService {

    private final ClubRepository clubRepository;
    private final UserRepository userRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final StudentUnionRepository studentUnionRepository;
    private final UniversityRepository universityRepository;
    private final ActivityLogService activityLogService;

    public DenyClubService(
            ClubRepository clubRepository,
            UserRepository userRepository,
            SuMembershipRepository suMembershipRepository,
            StudentUnionRepository studentUnionRepository,
            UniversityRepository universityRepository,
            ActivityLogService activityLogService
    ) {
        this.clubRepository = clubRepository;
        this.userRepository = userRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.studentUnionRepository = studentUnionRepository;
        this.universityRepository = universityRepository;
        this.activityLogService = activityLogService;
    }

    @Transactional
    public DenyClubResponseDto deny(UUID clubId, String callerEmail, DenyClubRequestDto request) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        if (!hasPermission(caller, club.getStudentUnionId())) {
            throw new InsufficientPermissionsException();
        }

        club.setStatus(ApprovalStatus.DENIED);
        club.setDenyReason(request.reason());
        Club saved = clubRepository.save(club);

        University university = studentUnionRepository.findById(saved.getStudentUnionId())
                .flatMap(su -> universityRepository.findById(su.getUniversityId()))
                .orElse(null);
        String actorName = caller.getFirstName() + (caller.getLastName() != null ? " " + caller.getLastName() : "");
        activityLogService.log(
                ActivityType.CLUB_DENIED,
                caller.getUserId(),
                actorName,
                saved.getId(),
                saved.getName(),
                university != null ? university.getId() : null,
                university != null ? university.getUniversityName() : null
        );

        return new DenyClubResponseDto(
                saved.getId(),
                saved.getName(),
                saved.getStudentUnionId(),
                saved.getStatus(),
                saved.getDenyReason()
        );
    }

    /**
     * Admins always pass. Otherwise the caller must hold an active SU_EXEC or SU_PRESIDENT
     * membership in the club's Student Union.
     */
    private boolean hasPermission(User caller, UUID studentUnionId) {
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }
        Optional<SuMembership> suMembership =
                suMembershipRepository.findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(studentUnionId, caller.getUserId());
        return suMembership
                .map(m -> m.getRole() == SuMembershipRole.SU_EXEC || m.getRole() == SuMembershipRole.SU_PRESIDENT)
                .orElse(false);
    }
}
