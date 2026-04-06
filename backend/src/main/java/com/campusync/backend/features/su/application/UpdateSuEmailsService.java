package com.campusync.backend.features.su.application;

import com.campusync.backend.features.su.api.dto.GetSuResponseDto;
import com.campusync.backend.features.su.api.dto.UpdateSuEmailsRequestDto;
import com.campusync.backend.features.su.persistence.StudentUnion;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class UpdateSuEmailsService {

    private final StudentUnionRepository studentUnionRepository;

    public UpdateSuEmailsService(StudentUnionRepository studentUnionRepository) {
        this.studentUnionRepository = studentUnionRepository;
    }

    public GetSuResponseDto update(UUID id, UpdateSuEmailsRequestDto request) {
        StudentUnion su = studentUnionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student Union not found"));

        if (request.primaryEmail() != null) su.setPrimaryEmail(request.primaryEmail());
        if (request.contactEmail() != null) su.setContactEmail(request.contactEmail());

        studentUnionRepository.save(su);

        return new GetSuResponseDto(
                su.getId(),
                su.getName(),
                su.getUniversityId(),
                su.getStatus(),
                su.getPrimaryEmail(),
                su.getContactEmail(),
                su.getDiscordUrl(),
                su.getLinkedinUrl(),
                su.getInstagramUrl(),
                su.getExternalUrl()
        );
    }
}