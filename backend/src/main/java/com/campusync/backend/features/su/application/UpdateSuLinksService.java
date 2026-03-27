package com.campusync.backend.features.su.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.su.api.dto.UpdateSuLinksRequestDto;
import com.campusync.backend.features.su.api.dto.UpdateSuLinksResponseDto;
import com.campusync.backend.features.su.exceptions.StudentUnionNotFoundException;
import com.campusync.backend.features.su.persistence.StudentUnion;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import com.campusync.backend.features.su.persistence.SuMembership;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Updates the social/external links for a Student Union.
 * Allowed by: the current SU_EXEC or SU_PRESIDENT of that SU, or any ADMIN.
 */
@Service
public class UpdateSuLinksService {

    private final StudentUnionRepository studentUnionRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final UserRepository userRepository;

    public UpdateSuLinksService(
            StudentUnionRepository studentUnionRepository,
            SuMembershipRepository suMembershipRepository,
            UserRepository userRepository
    ) {
        this.studentUnionRepository = studentUnionRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public UpdateSuLinksResponseDto updateLinks(UUID suId, String callerEmail, UpdateSuLinksRequestDto request) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        StudentUnion su = studentUnionRepository.findById(suId)
                .orElseThrow(() -> new StudentUnionNotFoundException(suId));

        if (!hasPermission(caller, su)) {
            throw new InsufficientPermissionsException();
        }

        // Passing null for a field clears the stored URL — this is intentional so callers
        // can remove a link without a separate DELETE endpoint.
        su.setDiscordUrl(request.discordUrl());
        su.setLinkedinUrl(request.linkedinUrl());
        su.setInstagramUrl(request.instagramUrl());
        su.setExternalUrl(request.externalUrl());
        StudentUnion saved = studentUnionRepository.save(su);

        return new UpdateSuLinksResponseDto(
                saved.getId(),
                saved.getName(),
                saved.getUniversityId(),
                saved.getStatus(),
                saved.getDiscordUrl(),
                saved.getLinkedinUrl(),
                saved.getInstagramUrl(),
                saved.getExternalUrl()
        );
    }

    private boolean hasPermission(User caller, StudentUnion su) {
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }
        // Only active memberships qualify — unjoin_at IS NULL means currently enrolled.
        Optional<SuMembership> membership = suMembershipRepository
                .findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(su.getId(), caller.getUserId());
        return membership
                .map(m -> m.getRole() == SuMembershipRole.SU_EXEC || m.getRole() == SuMembershipRole.SU_PRESIDENT)
                .orElse(false);
    }
}
