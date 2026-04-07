package com.campusync.backend.features.club.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.club.api.dto.ClubResponseDto;
import com.campusync.backend.features.club.api.dto.UpdateClubLinksRequestDto;
import com.campusync.backend.features.club.exceptions.ClubNotFoundException;
import com.campusync.backend.features.club.persistence.Club;
import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Updates the social/external links for a Club.
 * Allowed by: the current CLUB_EXEC or CLUB_PRESIDENT of that club, or any ADMIN.
 */
@Service
public class UpdateClubLinksService {

    private final ClubRepository clubRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final UserRepository userRepository;

    public UpdateClubLinksService(
            ClubRepository clubRepository,
            ClubMembershipRepository clubMembershipRepository,
            UserRepository userRepository
    ) {
        this.clubRepository = clubRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ClubResponseDto updateLinks(UUID clubId, String callerEmail, UpdateClubLinksRequestDto request) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ClubNotFoundException(clubId));

        if (!hasPermission(caller, club)) {
            throw new InsufficientPermissionsException();
        }

        // Passing null for a field clears the stored URL — this is intentional so callers
        // can remove a link without a separate DELETE endpoint.
        club.setDiscordUrl(request.discordUrl());
        club.setLinkedinUrl(request.linkedinUrl());
        club.setInstagramUrl(request.instagramUrl());
        club.setExternalUrl(request.externalUrl());
        if (request.description() != null) club.setDescription(request.description());
        Club saved = clubRepository.save(club);

        return new ClubResponseDto(
                saved.getId(),
                saved.getName(),
                saved.getAcronym(),
                saved.getDescription(),
                saved.getStudentUnionId(),
                saved.getStatus(),
                saved.getRequestedUserId(),
                saved.getDenyReason(),
                saved.getDiscordUrl(),
                saved.getLinkedinUrl(),
                saved.getInstagramUrl(),
                saved.getExternalUrl(),
                saved.getLogoUrl(),
                saved.getBannerUrl()
        );
    }

    /**
     * Unlike {@link TransferPresidentService}, SU-level authority (SU_EXEC / SU_PRESIDENT) does
     * NOT grant permission here. Link management is intentionally scoped to the club's own
     * officers to keep the privilege surface narrow.
     */
    private boolean hasPermission(User caller, Club club) {
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }
        // Only active memberships qualify — unjoin_at IS NULL means currently enrolled.
        Optional<ClubMembership> membership = clubMembershipRepository
                .findByClubIdAndUserIdAndUnjoinAtIsNull(club.getId(), caller.getUserId());
        return membership
                .map(m -> m.getRole() == ClubMembershipRole.CLUB_EXEC || m.getRole() == ClubMembershipRole.CLUB_PRESIDENT)
                .orElse(false);
    }
}
