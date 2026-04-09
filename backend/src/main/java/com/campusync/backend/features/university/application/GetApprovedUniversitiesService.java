package com.campusync.backend.features.university.application;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.university.api.dto.PublicUniversityDto;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GetApprovedUniversitiesService {

    private final UniversityRepository universityRepository;

    public GetApprovedUniversitiesService(UniversityRepository universityRepository) {
        this.universityRepository = universityRepository;
    }

    @Transactional(readOnly = true)
    public List<PublicUniversityDto> getApproved() {
        return universityRepository
                .findAllByApprovalStatus(ApprovalStatus.APPROVED)
                .stream()
                .map(u -> new PublicUniversityDto(u.getId(), u.getUniversityName(), u.getEmailDomain(), u.getColor()))
                .toList();
    }
}
