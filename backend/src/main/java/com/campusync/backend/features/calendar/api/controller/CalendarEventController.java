package com.campusync.backend.features.calendar.api.controller;

import com.campusync.backend.features.calendar.api.dto.CreateEventRequest;
import com.campusync.backend.features.calendar.api.dto.CreateEventResponse;
import com.campusync.backend.features.calendar.api.dto.UpdateEventRequest;
import com.campusync.backend.features.calendar.api.dto.UpdateEventResponse;
import com.campusync.backend.features.calendar.application.CalendarEventService;
import com.campusync.backend.features.calendar.persistence.CalendarEvent;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

    @PutMapping("/{eventId}")
    public UpdateEventResponse update(
            @PathVariable UUID eventId,
            @RequestBody UpdateEventRequest request,
            Principal principal
    ) {
        CalendarEvent updated = service.updateEvent(principal.getName(), eventId, request);
        return toUpdateResponse(updated);
    }

    @DeleteMapping("/{eventId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable UUID eventId,
            Principal principal
    ) {
        service.deleteEvent(principal.getName(), eventId);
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