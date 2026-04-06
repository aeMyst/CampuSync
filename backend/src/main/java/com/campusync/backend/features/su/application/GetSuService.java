package com.campusync.backend.features.su.application;

import com.campusync.backend.features.su.api.dto.GetSuResponseDto;
import com.campusync.backend.features.su.persistence.StudentUnion;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class GetSuService {

    private final StudentUnionRepository studentUnionRepository;

    public GetSuService(StudentUnionRepository studentUnionRepository) {
        this.studentUnionRepository = studentUnionRepository;
    }

    public GetSuResponseDto getById(UUID id) {
        StudentUnion su = studentUnionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student Union not found"));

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