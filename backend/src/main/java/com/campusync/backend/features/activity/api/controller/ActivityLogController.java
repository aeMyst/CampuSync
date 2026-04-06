package com.campusync.backend.features.activity.api.controller;

import com.campusync.backend.features.activity.api.dto.ActivityLogDto;
import com.campusync.backend.features.activity.application.GetActivityLogService;
import com.campusync.backend.features.activity.persistence.ActivityType;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/activity")
public class ActivityLogController {

    private final GetActivityLogService getActivityLogService;

    public ActivityLogController(GetActivityLogService getActivityLogService) {
        this.getActivityLogService = getActivityLogService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List paginated activity log", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Page<ActivityLogDto>> getActivityLog(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) ActivityType type
    ) {
        return ResponseEntity.ok(getActivityLogService.getPage(page, size, type));
    }
}
