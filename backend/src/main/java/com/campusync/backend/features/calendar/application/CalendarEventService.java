package com.campusync.backend.features.calendar.application;

import com.campusync.backend.features.calendar.api.dto.CreateEventRequest;
import com.campusync.backend.features.calendar.api.dto.UpdateEventRequest;
import com.campusync.backend.features.calendar.persistence.Calendar;
import com.campusync.backend.features.calendar.persistence.CalendarEvent;
import com.campusync.backend.features.calendar.persistence.CalendarEventRepository;
import com.campusync.backend.features.calendar.persistence.CalendarRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.github.f4b6a3.uuid.UuidCreator;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CalendarEventService {

    private final CalendarRepository calendarRepository;
    private final CalendarEventRepository eventRepository;
    private final UserRepository userRepository;

    public CalendarEventService(
            CalendarRepository calendarRepository,
            CalendarEventRepository eventRepository,
            UserRepository userRepository
    ) {
        this.calendarRepository = calendarRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CalendarEvent createEvent(String email, CreateEventRequest req) {
        User user = requireUserByEmail(email);
        Calendar calendar = requireCalendarForUser(user.getUserId());
        validateTimeRange(req.startAt(), req.endAt());

        CalendarEvent event = new CalendarEvent(
                UuidCreator.getTimeOrderedEpoch(),
                calendar,
                req.title().trim(),
                req.location(),
                req.startAt(),
                req.endAt()
        );

        return eventRepository.save(event);
    }

    @Transactional(readOnly = true)
    public List<CalendarEvent> listEvents(String email, OffsetDateTime from, OffsetDateTime to) {
        User user = requireUserByEmail(email);
        Calendar calendar = requireCalendarForUser(user.getUserId());

        if (from != null && to != null) {
            if (to.isBefore(from)) {
                throw new IllegalArgumentException("to must be >= from");
            }
            return eventRepository.findByCalendar_CalendarIdAndStartAtBetweenOrderByStartAtAsc(
                    calendar.getCalendarId(),
                    from,
                    to
            );
        }

        return eventRepository.findByCalendar_CalendarIdOrderByStartAtAsc(calendar.getCalendarId());
    }

    @Transactional(readOnly = true)
    public CalendarEvent getEvent(String email, UUID eventId) {
        User user = requireUserByEmail(email);
        Calendar calendar = requireCalendarForUser(user.getUserId());

        return eventRepository.findByEventIdAndCalendar_CalendarId(eventId, calendar.getCalendarId())
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
    }

    @Transactional
    public CalendarEvent updateEvent(String email, UUID eventId, UpdateEventRequest req) {
        CalendarEvent event = getEvent(email, eventId);

        if (req.title() != null) {
            event.setTitle(req.title().trim());
        }
        if (req.location() != null) {
            event.setLocation(req.location());
        }
        if (req.startAt() != null) {
            event.setStartAt(req.startAt());
        }
        if (req.endAt() != null) {
            event.setEndAt(req.endAt());
        }

        validateTimeRange(event.getStartAt(), event.getEndAt());
        return eventRepository.save(event);
    }

    @Transactional
    public void deleteEvent(String email, UUID eventId) {
        User user = requireUserByEmail(email);
        Calendar calendar = requireCalendarForUser(user.getUserId());

        long deleted = eventRepository.deleteByEventIdAndCalendar_CalendarId(eventId, calendar.getCalendarId());
        if (deleted == 0) {
            throw new IllegalArgumentException("Event not found");
        }
    }

    private User requireUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));
    }

    private Calendar requireCalendarForUser(UUID userId) {
        return calendarRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Calendar not found"));
    }

    private void validateTimeRange(OffsetDateTime start, OffsetDateTime end) {
        if (start == null || end == null) {
            throw new IllegalArgumentException("startAt and endAt are required");
        }
        if (!end.isAfter(start)) {
            throw new IllegalArgumentException("endAt must be after startAt");
        }
    }
}