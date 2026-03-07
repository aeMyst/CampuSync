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
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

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
                null,
                null,
                "manual",
                req.startAt(),
                req.endAt()
        );

        return eventRepository.save(event);
    }

    @Transactional
    public int importIcsEvents(String email, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("ICS file is required");
        }

        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase().endsWith(".ics")) {
            throw new IllegalArgumentException("Only .ics files are supported");
        }

        User user = requireUserByEmail(email);
        Calendar calendar = requireCalendarForUser(user.getUserId());

        try {
            String content = new String(file.getBytes(), StandardCharsets.UTF_8);
            List<Map<String, String>> rawEvents = parseIcsEvents(content);

            int importedCount = 0;

            for (Map<String, String> rawEvent : rawEvents) {
                String title = rawEvent.getOrDefault("SUMMARY", "Untitled Event");
                String location = rawEvent.get("LOCATION");
                String description = rawEvent.get("DESCRIPTION");
                String externalUid = rawEvent.get("UID");

                OffsetDateTime startAt = parseIcsDateTime(rawEvent.get("DTSTART"));
                OffsetDateTime endAt = parseIcsDateTime(rawEvent.get("DTEND"));

                if (startAt == null) {
                    continue;
                }

                if (endAt == null) {
                    endAt = startAt.plusHours(1);
                }

                validateTimeRange(startAt, endAt);

                CalendarEvent event;

                if (externalUid != null && !externalUid.isBlank()) {
                    OffsetDateTime finalEndAt = endAt;
                    event = eventRepository
                            .findByCalendar_CalendarIdAndExternalUid(calendar.getCalendarId(), externalUid)
                            .orElseGet(() -> new CalendarEvent(
                                    UuidCreator.getTimeOrderedEpoch(),
                                    calendar,
                                    title,
                                    location,
                                    description,
                                    externalUid,
                                    "ics_import",
                                    startAt,
                                    finalEndAt
                            ));
                } else {
                    event = new CalendarEvent(
                            UuidCreator.getTimeOrderedEpoch(),
                            calendar,
                            title,
                            location,
                            description,
                            null,
                            "ics_import",
                            startAt,
                            endAt
                    );
                }

                event.setTitle(title);
                event.setLocation(location);
                event.setDescription(description);
                event.setSourceType("ics_import");
                event.setStartAt(startAt);
                event.setEndAt(endAt);

                eventRepository.save(event);
                importedCount++;
            }

            return importedCount;
        } catch (Exception exception) {
            throw new IllegalArgumentException("Failed to parse ICS file");
        }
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

    private List<Map<String, String>> parseIcsEvents(String content) {
        List<String> lines = unfoldLines(content);
        List<Map<String, String>> events = new ArrayList<>();

        Map<String, String> currentEvent = null;

        for (String line : lines) {
            if ("BEGIN:VEVENT".equals(line)) {
                currentEvent = new HashMap<>();
                continue;
            }

            if ("END:VEVENT".equals(line)) {
                if (currentEvent != null) {
                    events.add(currentEvent);
                }
                currentEvent = null;
                continue;
            }

            if (currentEvent == null) {
                continue;
            }

            int colonIndex = line.indexOf(':');
            if (colonIndex < 0) {
                continue;
            }

            String rawKey = line.substring(0, colonIndex).trim();
            String value = line.substring(colonIndex + 1).trim();

            String key = rawKey.contains(";")
                    ? rawKey.substring(0, rawKey.indexOf(';'))
                    : rawKey;

            currentEvent.put(key, unescapeIcsText(value));
        }

        return events;
    }

    private List<String> unfoldLines(String content) {
        String normalized = content.replace("\r\n", "\n").replace("\r", "\n");
        String[] rawLines = normalized.split("\n");

        List<String> unfolded = new ArrayList<>();

        for (String line : rawLines) {
            if (!unfolded.isEmpty() && (line.startsWith(" ") || line.startsWith("\t"))) {
                int lastIndex = unfolded.size() - 1;
                unfolded.set(lastIndex, unfolded.get(lastIndex) + line.substring(1));
            } else {
                unfolded.add(line);
            }
        }

        return unfolded;
    }

    private String unescapeIcsText(String value) {
        if (value == null) {
            return null;
        }

        return value
                .replace("\\n", "\n")
                .replace("\\N", "\n")
                .replace("\\,", ",")
                .replace("\\;", ";")
                .replace("\\\\", "\\");
    }

    private OffsetDateTime parseIcsDateTime(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        try {
            if (value.matches("^\\d{8}$")) {
                LocalDate localDate = LocalDate.parse(value, DateTimeFormatter.BASIC_ISO_DATE);
                return localDate.atStartOfDay(ZoneId.systemDefault()).toOffsetDateTime();
            }

            if (value.endsWith("Z")) {
                DateTimeFormatter utcFormatter = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmssX");
                return OffsetDateTime.parse(value, utcFormatter);
            }

            LocalDateTime localDateTime = LocalDateTime.parse(
                    value,
                    DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss")
            );

            return localDateTime.atZone(ZoneId.systemDefault()).toOffsetDateTime();
        } catch (Exception exception) {
            return null;
        }
    }
}