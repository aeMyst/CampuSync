package com.campusync.backend.features.university.application;

import com.campusync.backend.features.activity.application.ActivityLogService;
import com.campusync.backend.features.activity.persistence.ActivityType;
import com.campusync.backend.features.university.api.dto.DenyUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.DenyUniversityResponseDto;
import com.campusync.backend.features.university.exceptions.UniversityAlreadyDeniedException;
import com.campusync.backend.features.university.exceptions.UniversityNotFoundException;
import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.infrastructure.email.SmtpEmailService;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DenyUniversityService {

    private static final Logger log = LoggerFactory.getLogger(DenyUniversityService.class);

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;
    private final SmtpEmailService emailService;
    private final ActivityLogService activityLogService;

    public DenyUniversityService(UniversityRepository universityRepository, UserRepository userRepository, SmtpEmailService emailService, ActivityLogService activityLogService) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.activityLogService = activityLogService;
    }

    @Transactional
    public DenyUniversityResponseDto deny(UUID universityId, String denierEmail, DenyUniversityRequestDto request) {
        User denier = userRepository.findByEmail(denierEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + denierEmail));

        University university = universityRepository.findById(universityId)
                .orElseThrow(() -> new UniversityNotFoundException(universityId));

        if (university.getApprovalStatus() == ApprovalStatus.DENIED) {
            throw new UniversityAlreadyDeniedException(universityId);
        }

        university.setApprovalStatus(ApprovalStatus.DENIED);
        university.setDenyReason(request.denyReason());

        University saved = universityRepository.save(university);

        String actorName = denier.getFirstName() + (denier.getLastName() != null ? " " + denier.getLastName() : "");
        activityLogService.log(
                ActivityType.UNIVERSITY_DENIED,
                denier.getUserId(),
                actorName,
                saved.getId(),
                saved.getUniversityName(),
                saved.getId(),
                saved.getUniversityName()
        );

        userRepository.findById(saved.getRequestedUserId()).ifPresentOrElse(
                requester -> emailService.sendUniversityDeniedEmail(
                        requester.getEmail(), saved.getUniversityName(), saved.getDenyReason()),
                () -> log.warn("Requester user {} not found; skipping denial email for university {}",
                        saved.getRequestedUserId(), saved.getId())
        );

        return new DenyUniversityResponseDto(
                saved.getId(),
                saved.getUniversityName(),
                saved.getEmailDomain(),
                saved.getApprovalStatus(),
                saved.getRequestedUserId(),
                saved.getApprovedBy(),
                saved.getDenyReason()
        );
    }
}
