package com.campusync.backend.features.university.application;

import com.campusync.backend.features.university.api.dto.UniversityListItemDto;
import com.campusync.backend.features.university.api.dto.UpdateUniversityRequestDto;
import com.campusync.backend.features.university.exceptions.UniversityNotFoundException;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateUniversityService {

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;

    public UpdateUniversityService(UniversityRepository universityRepository, UserRepository userRepository) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public UniversityListItemDto update(UUID id, UpdateUniversityRequestDto request) {
        University university = universityRepository.findById(id)
                .orElseThrow(() -> new UniversityNotFoundException(id));

        // Only update fields that were explicitly provided in the PATCH body.
        // Null means "caller didn't send this field" — not "set it to null".
        if (request.universityName() != null) {
            university.setUniversityName(request.universityName());
        }
        if (request.color() != null) {
            university.setColor(request.color());
        }

        University saved = universityRepository.save(university);

        String requesterEmail = userRepository.findById(saved.getRequestedUserId())
                .map(user -> user.getEmail())
                .orElse(null);

        return new UniversityListItemDto(
                saved.getId(),
                saved.getUniversityName(),
                saved.getEmailDomain(),
                saved.getApprovalStatus(),
                saved.getRequestedUserId(),
                requesterEmail,
                saved.getApprovedBy(),
                saved.getDenyReason(),
                saved.getColor(),
                saved.getRequestedAt() != null ? saved.getRequestedAt().format(java.time.format.DateTimeFormatter.ISO_OFFSET_DATE_TIME) : null
        );
    }
}
