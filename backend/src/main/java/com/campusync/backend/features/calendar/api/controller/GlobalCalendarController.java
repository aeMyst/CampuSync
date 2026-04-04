package com.campusync.backend.features.calendar.api.controller;

import com.campusync.backend.features.calendar.api.dto.GlobalCalendarEventDto;
import com.campusync.backend.features.calendar.application.GetGlobalCalendarEventsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/calendar/global")
@SecurityRequirement(name = "bearerAuth")
public class GlobalCalendarController {

    private final GetGlobalCalendarEventsService service;

    public GlobalCalendarController(GetGlobalCalendarEventsService service) {
        this.service = service;
    }

    @GetMapping("/events")
    @Operation(summary = "Get all published post events for the global calendar")
    public ResponseEntity<List<GlobalCalendarEventDto>> getGlobalEvents() {
        return ResponseEntity.ok(service.getEvents());
    }
}