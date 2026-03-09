package com.campusync.backend.features.calendar.api.controller;

import com.campusync.backend.features.calendar.api.dto.CreateEventRequest;
import com.campusync.backend.features.calendar.api.dto.CreateEventResponse;
import com.campusync.backend.features.calendar.api.dto.GetEventResponse;
import com.campusync.backend.features.calendar.api.dto.UpdateEventRequest;
import com.campusync.backend.features.calendar.api.dto.UpdateEventResponse;
import com.campusync.backend.features.calendar.application.CalendarEventService;
import com.campusync.backend.features.calendar.persistence.CalendarEvent;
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
@RequestMapping("/api/users/me/calendar/events")
public class CalendarEventController {

    private final CalendarEventService service;

    public CalendarEventController(CalendarEventService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<CreateEventResponse> create(
            @Valid @RequestBody CreateEventRequest request,
            Principal principal
    ) {
        CalendarEvent created = service.createEvent(principal.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(toCreateResponse(created));
    }

    @GetMapping
    public ResponseEntity<List<GetEventResponse>> getAllEvents(Principal principal) {
        return ResponseEntity.ok(service.getAllEvents(principal.getName()));
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Integer>> importIcs(
            @RequestParam("file") MultipartFile file,
            Principal principal
    ) {
        int importedCount = service.importIcsEvents(principal.getName(), file);
        return ResponseEntity.ok(Map.of("importedCount", importedCount));
    }

    @PutMapping("/{eventId}")
    public UpdateEventResponse update(
            @PathVariable UUID eventId,
            @RequestBody UpdateEventRequest request,
            Principal principal
    ) {
        CalendarEvent updated = service.updateEvent(principal.getName(), eventId, request);
        return toUpdateResponse(updated);
    }

    @PutMapping("/{eventId}/series")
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
    public void delete(
            @PathVariable UUID eventId,
            Principal principal
    ) {
        service.deleteEvent(principal.getName(), eventId);
    }

    @DeleteMapping("/{eventId}/series")
    @ResponseStatus(HttpStatus.NO_CONTENT)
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