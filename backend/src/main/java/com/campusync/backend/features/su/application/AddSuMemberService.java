package com.campusync.backend.features.su.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.common.exceptions.MemberAlreadyExistsException;
import com.campusync.backend.common.exceptions.MemberNotFoundException;
import com.campusync.backend.features.su.api.dto.AddSuMemberRequestDto;
import com.campusync.backend.features.su.api.dto.AddSuMemberResponseDto;
import com.campusync.backend.features.su.exceptions.StudentUnionNotFoundException;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import com.campusync.backend.features.su.persistence.SuMembership;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Adds a user to a Student Union with the specified role.
 * Permission: SU_PRESIDENT may add any role; SU_EXEC may add SU_MEMBER only; ADMIN bypasses all checks.
 * Torch-passing: adding a user as SU_PRESIDENT demotes the current president to SU_EXEC in-place.
 */
@Service
public class AddSuMemberService {

    private final StudentUnionRepository studentUnionRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final UserRepository userRepository;

    public AddSuMemberService(
            StudentUnionRepository studentUnionRepository,
            SuMembershipRepository suMembershipRepository,
            UserRepository userRepository
    ) {
        this.studentUnionRepository = studentUnionRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public AddSuMemberResponseDto add(UUID suId, AddSuMemberRequestDto request, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        studentUnionRepository.findById(suId)
                .orElseThrow(() -> new StudentUnionNotFoundException(suId));

        User target = userRepository.findById(request.userId())
                .orElseThrow(() -> new MemberNotFoundException("User not found: " + request.userId()));

        if (!isAllowed(caller, suId, request.role())) {
            throw new InsufficientPermissionsException();
        }

        if (suMembershipRepository.existsByStudentUnionIdAndUserIdAndUnjoinAtIsNull(suId, target.getUserId())) {
            throw new MemberAlreadyExistsException("User is already a member of the student union");
        }

        // Torch-passing: demote current president to SU_EXEC before granting new one
        if (request.role() == SuMembershipRole.SU_PRESIDENT) {
            List<SuMembership> currentPresidents = suMembershipRepository
                    .findByStudentUnionIdAndRoleAndUnjoinAtIsNull(suId, SuMembershipRole.SU_PRESIDENT);
            for (SuMembership president : currentPresidents) {
                president.setRole(SuMembershipRole.SU_EXEC);
                suMembershipRepository.save(president);
            }
        }

        SuMembership membership = new SuMembership(
                UUID.randomUUID(),
                suId,
                target.getUserId(),
                request.role(),
                LocalDateTime.now()
        );
        suMembershipRepository.save(membership);

        return new AddSuMemberResponseDto(suId, target.getUserId(), request.role());
    }

    private boolean isAllowed(User caller, UUID suId, SuMembershipRole requestedRole) {
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }

        Optional<SuMembership> callerMembership =
                suMembershipRepository.findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(suId, caller.getUserId());

        if (callerMembership.isEmpty()) {
            return false;
        }

        SuMembershipRole callerRole = callerMembership.get().getRole();

        return switch (callerRole) {
            case SU_PRESIDENT -> true;
            case SU_EXEC -> requestedRole == SuMembershipRole.SU_MEMBER;
            case SU_MEMBER -> false;
        };
    }
}
