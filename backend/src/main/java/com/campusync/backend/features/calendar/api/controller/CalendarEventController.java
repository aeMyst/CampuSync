package com.campusync.backend.features.calendar.api.controller;

import com.campusync.backend.features.calendar.api.dto.CreateEventRequest;
import com.campusync.backend.features.calendar.api.dto.CreateEventResponse;
import com.campusync.backend.features.calendar.api.dto.GetEventResponse;
import com.campusync.backend.features.calendar.api.dto.UpdateEventRequest;
import com.campusync.backend.features.calendar.api.dto.UpdateEventResponse;
import com.campusync.backend.features.calendar.application.CalendarEventService;
import com.campusync.backend.features.calendar.persistence.CalendarEvent;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/calendar/events")
@SecurityRequirement(name = "bearerAuth")
public class CalendarEventController {

    private final CalendarEventService service;

    public CalendarEventController(CalendarEventService service) {
        this.service = service;
    }

    @PostMapping
    @Operation(summary = "Create a calendar event")
    public ResponseEntity<List<CreateEventResponse>> create(
            @Valid @RequestBody CreateEventRequest request,
            Principal principal
    ) {
        List<CalendarEvent> created = service.createEvent(principal.getName(), request);
        List<CreateEventResponse> response = created.stream()
                .map(this::toCreateResponse)
                .toList();
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Get all calendar events for the authenticated user")
    public ResponseEntity<List<GetEventResponse>> getAllEvents(Principal principal) {
        return ResponseEntity.ok(service.getAllEvents(principal.getName()));
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Import calendar events from an ICS file")
    public ResponseEntity<Map<String, Integer>> importIcs(
            @RequestParam("file") MultipartFile file,
            Principal principal
    ) {
        int importedCount = service.importIcsEvents(principal.getName(), file);
        return ResponseEntity.ok(Map.of("importedCount", importedCount));
    }

    @PutMapping("/{eventId}")
    @Operation(summary = "Update a single calendar event")
    public UpdateEventResponse update(
            @PathVariable UUID eventId,
            @RequestBody UpdateEventRequest request,
            Principal principal
    ) {
        CalendarEvent updated = service.updateEvent(principal.getName(), eventId, request);
        return toUpdateResponse(updated);
    }

    @PutMapping("/{eventId}/series")
    @Operation(summary = "Update an entire recurring event series")
    public ResponseEntity<Void> updateSeries(
            @PathVariable UUID eventId,
            @RequestBody UpdateEventRequest request,
            Principal principal
    ) {
        service.updateSeries(principal.getName(), eventId, request);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{eventId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a single calendar event")
    public void delete(
            @PathVariable UUID eventId,
            Principal principal
    ) {
        service.deleteEvent(principal.getName(), eventId);
    }

    @DeleteMapping("/{eventId}/series")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete an entire recurring event series")
    public void deleteSeries(
            @PathVariable UUID eventId,
            Principal principal
    ) {
        service.deleteSeries(principal.getName(), eventId);
    }

    private CreateEventResponse toCreateResponse(CalendarEvent e) {
        return new CreateEventResponse(
                e.getEventId(),
                e.getCalendar().getCalendarId(),
                e.getTitle(),
                e.getLocation(),
                e.getStartAt(),
                e.getEndAt()
        );
    }

    private UpdateEventResponse toUpdateResponse(CalendarEvent e) {
        return new UpdateEventResponse(
                e.getEventId(),
                e.getCalendar().getCalendarId(),
                e.getTitle(),
                e.getLocation(),
                e.getStartAt(),
                e.getEndAt()
        );
    }
}