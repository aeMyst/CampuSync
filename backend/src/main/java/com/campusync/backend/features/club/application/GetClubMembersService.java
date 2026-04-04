package com.campusync.backend.features.club.application;

import com.campusync.backend.features.club.api.dto.ClubMemberResponseDto;
import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Returns all active members of a club with their roles. */
@Service
public class GetClubMembersService {

    private final ClubMembershipRepository clubMembershipRepository;
    private final UserRepository userRepository;

    public GetClubMembersService(
            ClubMembershipRepository clubMembershipRepository,
            UserRepository userRepository
    ) {
        this.clubMembershipRepository = clubMembershipRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ClubMemberResponseDto> getMembers(UUID clubId) {
        List<ClubMembership> memberships = clubMembershipRepository
                .findByClubIdAndUnjoinAtIsNull(clubId);

        List<ClubMemberResponseDto> result = new ArrayList<>();

        for (ClubMembership membership : memberships) {
            userRepository.findById(membership.getUserId()).ifPresent(user ->
                    result.add(toDto(user, membership))
            );
        }

        return result;
    }

    private ClubMemberResponseDto toDto(User user, ClubMembership membership) {
        return new ClubMemberResponseDto(
                user.getUserId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getAvatarUrl(),
                membership.getRole()
        );
    }
}