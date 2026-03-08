package com.campusync.backend.features.university.application;

import com.campusync.backend.features.university.api.dto.ApproveUniversityResponseDto;
import com.campusync.backend.features.university.exceptions.UniversityAlreadyApprovedException;
import com.campusync.backend.features.university.exceptions.UniversityNotFoundException;
import com.campusync.backend.features.university.persistence.ApprovalStatus;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApproveUniversityService {

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;

    public ApproveUniversityService(UniversityRepository universityRepository, UserRepository userRepository) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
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

        return new ApproveUniversityResponseDto(
                saved.getId(),
                saved.getUniversityName(),
                saved.getEmailDomain(),
                saved.getApprovalStatus(),
                saved.getRequestedUserId(),
                saved.getApprovedBy()
        );
    }
}
