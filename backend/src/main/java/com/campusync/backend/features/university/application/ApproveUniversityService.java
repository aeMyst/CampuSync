package com.campusync.backend.features.university.application;

import com.campusync.backend.features.activity.application.ActivityLogService;
import com.campusync.backend.features.activity.persistence.ActivityType;
import com.campusync.backend.features.su.persistence.StudentUnion;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import com.campusync.backend.features.su.persistence.SuMembership;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.university.api.dto.ApproveUniversityResponseDto;
import com.campusync.backend.features.university.exceptions.UniversityAlreadyApprovedException;
import com.campusync.backend.features.university.exceptions.UniversityNotFoundException;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.infrastructure.email.SmtpEmailService;
import java.time.LocalDateTime;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApproveUniversityService {

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;
    private final StudentUnionRepository studentUnionRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final SmtpEmailService emailService;
    private final ActivityLogService activityLogService;

    public ApproveUniversityService(
            UniversityRepository universityRepository,
            UserRepository userRepository,
            StudentUnionRepository studentUnionRepository,
            SuMembershipRepository suMembershipRepository,
            SmtpEmailService emailService,
            ActivityLogService activityLogService
    ) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
        this.studentUnionRepository = studentUnionRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.emailService = emailService;
        this.activityLogService = activityLogService;
    }

    @Transactional
    public ApproveUniversityResponseDto approve(UUID universityId, String approverEmail) {
        User approver = userRepository.findByEmail(approverEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + approverEmail));

        University university = universityRepository.findById(universityId)
                .orElseThrow(() -> new UniversityNotFoundException(universityId));

        if (university.getApprovalStatus() == ApprovalStatus.APPROVED) {
            throw new UniversityAlreadyApprovedException(universityId);
        }

        university.setApprovalStatus(ApprovalStatus.APPROVED);
        university.setApprovedBy(approver.getUserId());

        University saved = universityRepository.save(university);

        String actorName = approver.getFirstName() + (approver.getLastName() != null ? " " + approver.getLastName() : "");
        activityLogService.log(
                ActivityType.UNIVERSITY_APPROVED,
                approver.getUserId(),
                actorName,
                saved.getId(),
                saved.getUniversityName(),
                saved.getId(),
                saved.getUniversityName()
        );

        // Bootstrapping: the first Student Union is created automatically on approval so
        // the SU president can immediately start configuring clubs without an extra admin step.
        // The user who originally submitted the request becomes its SU_PRESIDENT.
        StudentUnion studentUnion = new StudentUnion(
                UUID.randomUUID(),
                saved.getUniversityName() + " Student Union",
                saved.getId(),
                ApprovalStatus.APPROVED
        );
        StudentUnion savedSu = studentUnionRepository.save(studentUnion);

        SuMembership presidentMembership = new SuMembership(
                UUID.randomUUID(),
                savedSu.getId(),
                saved.getRequestedUserId(),
                SuMembershipRole.SU_PRESIDENT,
                LocalDateTime.now()
        );
        suMembershipRepository.save(presidentMembership);

        // Notify the requester that their university has been approved.
        userRepository.findById(saved.getRequestedUserId()).ifPresent(requester ->
                emailService.sendUniversityApprovedEmail(requester.getEmail(), saved.getUniversityName())
        );

        return new ApproveUniversityResponseDto(
                saved.getId(),
                saved.getUniversityName(),
                saved.getEmailDomain(),
                saved.getApprovalStatus(),
                saved.getRequestedUserId(),
                saved.getApprovedBy(),
                saved.getColor()
        );
    }
}
