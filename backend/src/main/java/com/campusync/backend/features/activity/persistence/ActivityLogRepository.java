package com.campusync.backend.features.activity.persistence;

import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, UUID> {

    Page<ActivityLog> findAllByOrderByOccurredAtDesc(Pageable pageable);

    Page<ActivityLog> findAllByActivityTypeOrderByOccurredAtDesc(ActivityType type, Pageable pageable);
}
