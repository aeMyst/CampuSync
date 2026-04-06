package com.campusync.backend.features.activity.application;

import com.campusync.backend.features.activity.api.dto.ActivityLogDto;
import com.campusync.backend.features.activity.persistence.ActivityLog;
import com.campusync.backend.features.activity.persistence.ActivityLogRepository;
import com.campusync.backend.features.activity.persistence.ActivityType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class GetActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    public GetActivityLogService(ActivityLogRepository activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }

    public Page<ActivityLogDto> getPage(int page, int size, ActivityType type) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ActivityLog> results = (type != null)
                ? activityLogRepository.findAllByActivityTypeOrderByOccurredAtDesc(type, pageable)
                : activityLogRepository.findAllByOrderByOccurredAtDesc(pageable);
        return results.map(this::toDto);
    }

    private ActivityLogDto toDto(ActivityLog log) {
        return new ActivityLogDto(
                log.getId(),
                log.getActivityType().name(),
                log.getActorName(),
                log.getTargetName(),
                log.getUniversityId(),
                log.getUniversityName(),
                log.getOccurredAt()
        );
    }
}
