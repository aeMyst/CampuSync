package com.campusync.backend.features.su.application;

import com.campusync.backend.features.su.api.dto.SuResponseDto;
import com.campusync.backend.features.su.persistence.StudentUnion;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Read-only query to retrieve a Student Union by its associated university. */
@Service
public class GetSuService {

    private final StudentUnionRepository studentUnionRepository;

    public GetSuService(StudentUnionRepository studentUnionRepository) {
        this.studentUnionRepository = studentUnionRepository;
    }

    @Transactional(readOnly = true)
    public Optional<SuResponseDto> getByUniversityId(UUID universityId) {
        return studentUnionRepository.findByUniversityId(universityId)
                .map(this::toDto);
    }

    private SuResponseDto toDto(StudentUnion su) {
        return new SuResponseDto(
                su.getId(),
                su.getName(),
                su.getUniversityId(),
                su.getStatus().name(),
                su.getDiscordUrl(),
                su.getLinkedinUrl(),
                su.getInstagramUrl(),
                su.getExternalUrl()
        );
    }
}
