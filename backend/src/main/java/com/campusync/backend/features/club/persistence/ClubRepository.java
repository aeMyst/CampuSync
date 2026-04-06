package com.campusync.backend.features.club.persistence;

import com.campusync.backend.common.enums.ApprovalStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ClubRepository extends JpaRepository<Club, UUID> {

    List<Club> findAllByStudentUnionId(UUID studentUnionId);

    List<Club> findAllByStatus(ApprovalStatus status);

    List<Club> findAllByStudentUnionIdAndStatus(UUID studentUnionId, ApprovalStatus status);

    @Query("SELECT c FROM Club c WHERE c.status = 'APPROVED' AND " +
            "(LOWER(c.name) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
            "LOWER(c.acronym) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
            "LOWER(c.description) LIKE LOWER(CONCAT('%', :q, '%')))")
    List<Club> searchApproved(@Param("q") String q);
}