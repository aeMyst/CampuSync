package com.campusync.backend.features.su.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.common.exceptions.MemberNotFoundException;
import com.campusync.backend.features.su.api.dto.RemoveSuMemberResponseDto;
import com.campusync.backend.features.su.exceptions.StudentUnionNotFoundException;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import com.campusync.backend.features.su.persistence.SuMembership;
import com.campusync.backend.features.su.persistence.SuMembershipRepository;
import com.campusync.backend.features.su.persistence.SuMembershipRole;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Removes a user from a Student Union via soft-delete (sets unjoin_at).
 * Presidents cannot be directly removed — the torch must be passed first.
 * Permission: SU_PRESIDENT may remove SU_EXEC or SU_MEMBER; SU_EXEC may remove SU_MEMBER only; ADMIN bypasses.
 */
@Service
public class RemoveSuMemberService {

    private final StudentUnionRepository studentUnionRepository;
    private final SuMembershipRepository suMembershipRepository;
    private final UserRepository userRepository;

    public RemoveSuMemberService(
            StudentUnionRepository studentUnionRepository,
            SuMembershipRepository suMembershipRepository,
            UserRepository userRepository
    ) {
        this.studentUnionRepository = studentUnionRepository;
        this.suMembershipRepository = suMembershipRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public RemoveSuMemberResponseDto remove(UUID suId, UUID targetUserId, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + callerEmail));

        studentUnionRepository.findById(suId)
                .orElseThrow(() -> new StudentUnionNotFoundException(suId));

        SuMembership targetMembership = suMembershipRepository
                .findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(suId, targetUserId)
                .orElseThrow(() -> new MemberNotFoundException("User is not an active member of the student union"));

        // President guard comes before the permission check so that even ADMIN gets a 400
        // rather than silently orphaning an SU with no president. The correct flow is to
        // first pass the role via POST /{id}/members with role: SU_PRESIDENT, which demotes
        // the outgoing president, then remove them if desired.
        if (targetMembership.getRole() == SuMembershipRole.SU_PRESIDENT) {
            throw new IllegalArgumentException("Pass the president role to another member before removing them");
        }

        if (!isAllowed(caller, suId, targetMembership.getRole())) {
            throw new InsufficientPermissionsException();
        }

        // Soft-delete: unjoin_at marks when the membership ended while preserving the
        // historical record. Active memberships are always those where unjoin_at IS NULL.
        targetMembership.setUnjoinAt(LocalDateTime.now());
        suMembershipRepository.save(targetMembership);

        return new RemoveSuMemberResponseDto(suId, targetUserId);
    }

    private boolean isAllowed(User caller, UUID suId, SuMembershipRole targetRole) {
        // ADMIN bypasses membership entirely — no DB lookup needed
        if (caller.getRole() == UserRole.ADMIN) {
            return true;
        }

        Optional<SuMembership> callerMembership =
                suMembershipRepository.findByStudentUnionIdAndUserIdAndUnjoinAtIsNull(suId, caller.getUserId());

        if (callerMembership.isEmpty()) {
            return false;
        }

        SuMembershipRole callerRole = callerMembership.get().getRole();

        // SU_EXEC can only remove regular members — preventing lateral removal where one exec
        // could kick out another exec of equal standing.
        return switch (callerRole) {
            case SU_PRESIDENT -> targetRole == SuMembershipRole.SU_EXEC || targetRole == SuMembershipRole.SU_MEMBER;
            case SU_EXEC -> targetRole == SuMembershipRole.SU_MEMBER;
            case SU_MEMBER -> false;
        };
    }
}
