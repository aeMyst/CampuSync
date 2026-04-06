package com.campusync.backend.features.club.application;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.activity.application.ActivityLogService;
import com.campusync.backend.features.activity.persistence.ActivityType;
import com.campusync.backend.features.club.api.dto.CreateClubRequestDto;
import com.campusync.backend.features.club.api.dto.CreateClubResponseDto;
import com.campusync.backend.features.club.exceptions.ClubStudentUnionNotFoundException;
import com.campusync.backend.features.club.exceptions.ClubStudentUnionNotApprovedException;
import com.campusync.backend.features.club.persistence.Club;
import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.su.persistence.StudentUnion;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.time.LocalDateTime;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CreateClubService {

    private final ClubRepository clubRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final StudentUnionRepository studentUnionRepository;
    private final UserRepository userRepository;
    private final UniversityRepository universityRepository;
    private final ActivityLogService activityLogService;

    public CreateClubService(
            ClubRepository clubRepository,
            ClubMembershipRepository clubMembershipRepository,
            StudentUnionRepository studentUnionRepository,
            UserRepository userRepository,
            UniversityRepository universityRepository,
            ActivityLogService activityLogService
    ) {
        this.clubRepository = clubRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.studentUnionRepository = studentUnionRepository;
        this.userRepository = userRepository;
        this.universityRepository = universityRepository;
        this.activityLogService = activityLogService;
    }

    @Transactional
    public CreateClubResponseDto create(CreateClubRequestDto request, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        // Clubs can only be created under an already-approved Student Union
        StudentUnion studentUnion = studentUnionRepository.findById(request.studentUnionId())
                .orElseThrow(() -> new ClubStudentUnionNotFoundException(request.studentUnionId()));

        if (studentUnion.getStatus() != ApprovalStatus.APPROVED) {
            throw new ClubStudentUnionNotApprovedException(request.studentUnionId());
        }

        // New clubs start PENDING until approved by the SU
        Club club = new Club(
                UUID.randomUUID(),
                request.name(),
                request.description(),
                request.studentUnionId(),
                ApprovalStatus.PENDING,
                caller.getUserId()
        );
        club.setAcronym(request.acronym());
        club.setDiscordUrl(request.discordUrl());
        club.setInstagramUrl(request.instagramUrl());
        club.setExternalUrl(request.externalUrl());
        Club saved = clubRepository.save(club);

        University university = universityRepository.findById(studentUnion.getUniversityId()).orElse(null);
        String actorName = caller.getFirstName() + (caller.getLastName() != null ? " " + caller.getLastName() : "");
        activityLogService.log(
                ActivityType.CLUB_REQUESTED,
                caller.getUserId(),
                actorName,
                saved.getId(),
                saved.getName(),
                university != null ? university.getId() : null,
                university != null ? university.getUniversityName() : null
        );

        // The requesting user is immediately granted the CLUB_PRESIDENT role
        ClubMembership presidentMembership = new ClubMembership(
                UUID.randomUUID(),
                saved.getId(),
                caller.getUserId(),
                ClubMembershipRole.CLUB_PRESIDENT,
                LocalDateTime.now()
        );
        clubMembershipRepository.save(presidentMembership);

        return new CreateClubResponseDto(saved.getId(), saved.getName(), saved.getAcronym(), saved.getStatus());
    }
}
