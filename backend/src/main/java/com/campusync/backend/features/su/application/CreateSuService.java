package com.campusync.backend.features.su.application;

import com.campusync.backend.features.su.api.dto.CreateSuRequestDto;
import com.campusync.backend.features.su.api.dto.CreateSuResponseDto;
import com.campusync.backend.features.su.exceptions.SuUniversityNotFoundException;
import com.campusync.backend.features.su.exceptions.UniversityNotApprovedException;
import com.campusync.backend.features.su.persistence.StudentUnion;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CreateSuService {

    private final StudentUnionRepository studentUnionRepository;
    private final UniversityRepository universityRepository;

    public CreateSuService(
            StudentUnionRepository studentUnionRepository,
            UniversityRepository universityRepository
    ) {
        this.studentUnionRepository = studentUnionRepository;
        this.universityRepository = universityRepository;
    }

    @Transactional
    public CreateSuResponseDto create(CreateSuRequestDto request) {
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

        return new CreateSuResponseDto(
                saved.getId(),
                saved.getName(),
                saved.getUniversityId()
        );
    }
}
