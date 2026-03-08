package com.campusync.backend.features.university.application;

import com.campusync.backend.features.university.api.dto.DenyUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.DenyUniversityResponseDto;
import com.campusync.backend.features.university.exceptions.UniversityAlreadyDeniedException;
import com.campusync.backend.features.university.exceptions.UniversityNotFoundException;
import com.campusync.backend.features.university.persistence.ApprovalStatus;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DenyUniversityService {

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;

    public DenyUniversityService(UniversityRepository universityRepository, UserRepository userRepository) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public DenyUniversityResponseDto deny(UUID universityId, String denierEmail, DenyUniversityRequestDto request) {
        userRepository.findByEmail(denierEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + denierEmail));

        University university = universityRepository.findById(universityId)
                .orElseThrow(() -> new UniversityNotFoundException(universityId));

        if (university.getApprovalStatus() == ApprovalStatus.DENIED) {
            throw new UniversityAlreadyDeniedException(universityId);
        }

        university.setApprovalStatus(ApprovalStatus.DENIED);
        university.setDenyReason(request.denyReason());

        University saved = universityRepository.save(university);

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
