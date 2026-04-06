package com.campusync.backend.features.university.application;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.university.api.dto.UniversityListItemDto;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.time.format.DateTimeFormatter;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ListUniversitiesService {

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;

    public ListUniversitiesService(UniversityRepository universityRepository, UserRepository userRepository) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<UniversityListItemDto> list(ApprovalStatus status) {
        // A null status means the caller wants all universities regardless of state;
        // a non-null status filters to only that bucket (PENDING / APPROVED / DENIED).
        List<University> universities = status != null
                ? universityRepository.findAllByApprovalStatus(status)
                : universityRepository.findAll();

        return universities.stream()
                .map(u -> {
                    String requesterEmail = userRepository.findById(u.getRequestedUserId())
                            .map(user -> user.getEmail())
                            .orElse(null);
                    return new UniversityListItemDto(
                            u.getId(),
                            u.getUniversityName(),
                            u.getEmailDomain(),
                            u.getApprovalStatus(),
                            u.getRequestedUserId(),
                            requesterEmail,
                            u.getApprovedBy(),
                            u.getDenyReason(),
                            u.getColor(),
                            u.getRequestedAt() != null ? u.getRequestedAt().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME) : null
                    );
                })
                .toList();
    }
}
