package com.campusync.backend.features.university.persistence;

import com.campusync.backend.common.enums.ApprovalStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UniversityRepository extends JpaRepository<University, UUID> {

    /** Used during initiation to block duplicate domains for already-approved universities. */
    boolean existsByEmailDomainAndApprovalStatus(String emailDomain, ApprovalStatus approvalStatus);

    /** Fetches all universities filtered to a single approval bucket (PENDING / APPROVED / DENIED). */
    List<University> findAllByApprovalStatus(ApprovalStatus approvalStatus);

    /** Looks up the university whose registration was submitted by the given user. One-to-one by design. */
    Optional<University> findByRequestedUserId(UUID requestedUserId);

    /** Looks up a university by its email domain (e.g. "cs.ucalgary.ca"). */
    Optional<University> findByEmailDomain(String emailDomain);
}
