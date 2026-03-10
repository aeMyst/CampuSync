package com.campusync.backend.features.club.persistence;

import com.campusync.backend.common.enums.ApprovalStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Data access for {@link Club} entities. */
public interface ClubRepository extends JpaRepository<Club, UUID> {

    /** Returns all clubs belonging to the given Student Union. */
    List<Club> findAllByStudentUnionId(UUID studentUnionId);

    /** Returns all clubs matching the given approval status. */
    List<Club> findAllByStatus(ApprovalStatus status);

    /** Returns clubs filtered by both Student Union and status. */
    List<Club> findAllByStudentUnionIdAndStatus(UUID studentUnionId, ApprovalStatus status);
}
