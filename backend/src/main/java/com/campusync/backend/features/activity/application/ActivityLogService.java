package com.campusync.backend.features.activity.application;

import com.campusync.backend.features.activity.persistence.ActivityLog;
import com.campusync.backend.features.activity.persistence.ActivityLogRepository;
import com.campusync.backend.features.activity.persistence.ActivityType;
import java.time.OffsetDateTime;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    public ActivityLogService(ActivityLogRepository activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }

    public void log(ActivityType type, UUID actorUserId, String actorName,
                    UUID targetId, String targetName, UUID universityId, String universityName) {
        ActivityLog entry = new ActivityLog(
                UUID.randomUUID(),
                type,
                actorUserId,
                actorName,
                targetId,
                targetName,
                universityId,
                universityName,
                OffsetDateTime.now()
        );
        activityLogRepository.save(entry);
    }
}
