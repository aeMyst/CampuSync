package com.campusync.backend.features.club.application;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.club.api.dto.ClubResponseDto;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.Club;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Read-only queries for club data. Supports optional filtering by university, Student Union and/or status. */
@Service
public class GetClubService {

    private final ClubRepository clubRepository;
    private final StudentUnionRepository studentUnionRepository;

    public GetClubService(ClubRepository clubRepository, StudentUnionRepository studentUnionRepository) {
        this.clubRepository = clubRepository;
        this.studentUnionRepository = studentUnionRepository;
    }

    @Transactional(readOnly = true)
    public ClubResponseDto getById(UUID clubId) {
        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));
        return toDto(club);
    }

    @Transactional(readOnly = true)
    public List<ClubResponseDto> getAll(UUID universityId, UUID studentUnionId, ApprovalStatus status) {
        // Resolve studentUnionId from universityId when only the latter is provided
        if (universityId != null && studentUnionId == null) {
            studentUnionId = studentUnionRepository.findByUniversityId(universityId)
                    .map(su -> su.getId())
                    .orElse(null);
            // University has no SU yet — return empty list
            if (studentUnionId == null) {
                return List.of();
            }
        }

        List<Club> clubs;
        if (studentUnionId != null && status != null) {
            clubs = clubRepository.findAllByStudentUnionIdAndStatus(studentUnionId, status);
        } else if (studentUnionId != null) {
            clubs = clubRepository.findAllByStudentUnionId(studentUnionId);
        } else if (status != null) {
            clubs = clubRepository.findAllByStatus(status);
        } else {
            clubs = clubRepository.findAll();
        }
        return clubs.stream().map(this::toDto).toList();
    }

    private ClubResponseDto toDto(Club club) {
        return new ClubResponseDto(
                club.getId(),
                club.getName(),
                club.getAcronym(),
                club.getDescription(),
                club.getStudentUnionId(),
                club.getStatus(),
                club.getRequestedUserId(),
                club.getDenyReason(),
                club.getDiscordUrl(),
                club.getLinkedinUrl(),
                club.getInstagramUrl(),
                club.getExternalUrl(),
                club.getLogoUrl(),
                club.getBannerUrl()
        );
    }
}
