package com.campusync.backend.features.university.application;

import com.campusync.backend.features.university.api.dto.CreateUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.CreateUniversityResponseDto;
import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.github.f4b6a3.uuid.UuidCreator;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CreateUniversityRequestService {

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;

    public CreateUniversityRequestService(UniversityRepository universityRepository, UserRepository userRepository) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CreateUniversityResponseDto create(CreateUniversityRequestDto request, String requesterEmail) {
        User requester = userRepository.findByEmail(requesterEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + requesterEmail));

        // Email domain is normalised to lowercase; name and domain are trimmed.
        // Time-ordered UUID keeps database inserts efficient.
        University university = new University(
                UuidCreator.getTimeOrderedEpoch(),
                request.universityName().trim(),
                ApprovalStatus.PENDING,
                null,
                null,
                request.emailDomain().trim().toLowerCase(),
                requester.getUserId(),
                "#3348FF",
                java.time.OffsetDateTime.now()
        );

        University saved = universityRepository.save(university);

        return new CreateUniversityResponseDto(
                saved.getId(),
                saved.getUniversityName(),
                saved.getEmailDomain(),
                saved.getApprovalStatus(),
                saved.getRequestedUserId()
        );
    }
}
