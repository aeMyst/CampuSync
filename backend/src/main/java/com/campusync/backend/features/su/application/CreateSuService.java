package com.campusync.backend.features.su.application;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.activity.application.ActivityLogService;
import com.campusync.backend.features.activity.persistence.ActivityType;
import com.campusync.backend.features.su.api.dto.CreateSuRequestDto;
import com.campusync.backend.features.su.api.dto.CreateSuResponseDto;
import com.campusync.backend.features.su.exceptions.SuUniversityNotFoundException;
import com.campusync.backend.features.su.exceptions.UniversityNotApprovedException;
import com.campusync.backend.features.su.persistence.StudentUnion;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import com.campusync.backend.features.su.persistence.SuMembership;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.time.LocalDateTime;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CreateSuService {

    private final StudentUnionRepository studentUnionRepository;
    private final UniversityRepository universityRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;

    public CreateSuService(
            StudentUnionRepository studentUnionRepository,
            UniversityRepository universityRepository,
            SuMembershipRepository suMembershipRepository,
            UserRepository userRepository,
            ActivityLogService activityLogService
    ) {
        this.studentUnionRepository = studentUnionRepository;
        this.universityRepository = universityRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
    }

    @Transactional
    public CreateSuResponseDto create(CreateSuRequestDto request, String callerEmail) {
        // callerEmail comes from the JWT principal — resolved by the controller from the security context
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        University university = universityRepository.findById(request.universityId())
                .orElseThrow(() -> new SuUniversityNotFoundException(request.universityId()));

        // A Student Union can only be created under an already-approved university
        if (university.getApprovalStatus() != ApprovalStatus.APPROVED) {
            throw new UniversityNotApprovedException(request.universityId());
        }

        // New SUs start as PENDING until further approval logic is applied
        StudentUnion studentUnion = new StudentUnion(
                UUID.randomUUID(),
                request.name(),
                request.universityId(),
                ApprovalStatus.PENDING
        );

        StudentUnion saved = studentUnionRepository.save(studentUnion);

        String actorName = caller.getFirstName() + (caller.getLastName() != null ? " " + caller.getLastName() : "");
        activityLogService.log(
                ActivityType.STUDENT_UNION_CREATED,
                caller.getUserId(),
                actorName,
                saved.getId(),
                saved.getName(),
                university.getId(),
                university.getUniversityName()
        );

        // Seed the founding member as SU_PRESIDENT so the SU has an owner immediately.
        // Without this, the SU would exist but no one could manage its members until
        // a membership row was manually inserted.
        SuMembership presidentMembership = new SuMembership(
                UUID.randomUUID(),
                saved.getId(),
                caller.getUserId(),
                SuMembershipRole.SU_PRESIDENT,
                LocalDateTime.now()
        );
        suMembershipRepository.save(presidentMembership);

        return new CreateSuResponseDto(
                saved.getId(),
                saved.getName(),
                saved.getUniversityId()
        );
    }
}
