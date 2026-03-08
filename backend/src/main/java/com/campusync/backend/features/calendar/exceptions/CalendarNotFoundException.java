package com.campusync.backend.features.calendar.exceptions;

public class CalendarNotFoundException extends RuntimeException {
    public CalendarNotFoundException(Long calendarId) {
        super("Calendar not found: " + calendarId);
    }
}