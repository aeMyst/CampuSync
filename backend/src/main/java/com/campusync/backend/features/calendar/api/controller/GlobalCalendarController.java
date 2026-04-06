package com.campusync.backend.features.calendar.api.controller;

import com.campusync.backend.features.calendar.api.dto.CanadaHolidayDto;
import com.campusync.backend.features.calendar.api.dto.GlobalCalendarEventDto;
import com.campusync.backend.features.calendar.application.GetGlobalCalendarEventsService;
import com.campusync.backend.features.calendar.persistence.CanadaHoliday;
import com.campusync.backend.features.calendar.persistence.CanadaHolidayRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.time.Year;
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
    private final CanadaHolidayRepository canadaHolidayRepository;

    public GlobalCalendarController(
            GetGlobalCalendarEventsService service,
            CanadaHolidayRepository canadaHolidayRepository
    ) {
        this.service = service;
        this.canadaHolidayRepository = canadaHolidayRepository;
    }

    @GetMapping("/events")
    @Operation(summary = "Get all published post events for the global calendar")
    public ResponseEntity<List<GlobalCalendarEventDto>> getGlobalEvents() {
        return ResponseEntity.ok(service.getEvents());
    }

    @GetMapping("/holidays")
    @Operation(summary = "Get federal Canadian holidays for the current year")
    public ResponseEntity<List<CanadaHolidayDto>> getHolidays() {
        // Holidays are kept as a separate endpoint from /events so the frontend can
        // style and handle them differently (all-day, no post, no location, etc.).
        List<CanadaHolidayDto> holidays = canadaHolidayRepository
                .findByYear(Year.now().getValue())
                .stream()
                .map(this::toDto)
                .toList();
        return ResponseEntity.ok(holidays);
    }

    private CanadaHolidayDto toDto(CanadaHoliday holiday) {
        return new CanadaHolidayDto(
                holiday.getId(),
                holiday.getNameEn(),
                holiday.getNameFr(),
                holiday.getDate(),
                holiday.getObservedDate()
        );
    }
}