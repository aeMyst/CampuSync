package com.campusync.backend.features.activity.api.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ActivityLogDto(
        UUID id,
        String activityType,
        String actorName,
        String targetName,
        UUID universityId,
        String universityName,
        OffsetDateTime occurredAt
) {}
