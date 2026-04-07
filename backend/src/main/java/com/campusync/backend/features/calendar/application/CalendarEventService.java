package com.campusync.backend.features.calendar.application;

import com.campusync.backend.features.calendar.api.dto.CreateEventRequest;
import com.campusync.backend.features.calendar.api.dto.GetEventResponse;
import com.campusync.backend.features.calendar.api.dto.UpdateEventRequest;
import com.campusync.backend.features.calendar.persistence.Calendar;
import com.campusync.backend.features.calendar.persistence.CalendarEvent;
import com.campusync.backend.features.calendar.persistence.CalendarEventRepository;
import com.campusync.backend.features.calendar.persistence.CalendarRepository;
import com.campusync.backend.features.post.persistence.PostRsvpRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.github.f4b6a3.uuid.UuidCreator;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class CalendarEventService {

    private static final int MAX_RECURRING_OCCURRENCES = 200;
    private static final String RSVP_SOURCE_TYPE = "RSVP";

    private final CalendarRepository calendarRepository;
    private final CalendarEventRepository eventRepository;
    private final PostRsvpRepository postRsvpRepository;
    private final UserRepository userRepository;

    public CalendarEventService(
            CalendarRepository calendarRepository,
            CalendarEventRepository eventRepository,
            PostRsvpRepository postRsvpRepository,
            UserRepository userRepository
    ) {
        this.calendarRepository = calendarRepository;
        this.eventRepository = eventRepository;
        this.postRsvpRepository = postRsvpRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public List<CalendarEvent> createEvent(String email, CreateEventRequest req) {
        User user = requireUserByEmail(email);
        Calendar calendar = requireCalendarForUser(user.getUserId());
        validateTimeRange(req.startAt(), req.endAt());

        List<CalendarEvent> saved = new ArrayList<>();

        if (req.isRecurring() && req.rrule() != null && !req.rrule().isBlank()) {
            List<OccurrenceWindow> occurrences = expandOccurrences(
                    req.startAt(),
                    req.endAt(),
                    req.rrule(),
                    null
            );

            String recurrenceGroupId = UuidCreator.getTimeOrderedEpoch().toString();

            for (OccurrenceWindow occurrence : occurrences) {
                CalendarEvent event = new CalendarEvent(
                        UuidCreator.getTimeOrderedEpoch(),
                        calendar,
                        req.title().trim(),
                        req.location(),
                        req.description(),
                        null,
                        "manual",
                        true,
                        recurrenceGroupId,
                        req.rrule(),
                        occurrence.startAt(),
                        occurrence.endAt()
                );
                event.setColor(req.color());
                saved.add(eventRepository.save(event));
            }
        } else {
            CalendarEvent event = new CalendarEvent(
                    UuidCreator.getTimeOrderedEpoch(),
                    calendar,
                    req.title().trim(),
                    req.location(),
                    req.description(),
                    null,
                    "manual",
                    false,
                    null,
                    null,
                    req.startAt(),
                    req.endAt()
            );
            event.setColor(req.color());
            saved.add(eventRepository.save(event));
        }

        return saved;
    }

    @Transactional(readOnly = true)
    public List<GetEventResponse> getAllEvents(String email) {
        User user = requireUserByEmail(email);
        Calendar calendar = requireCalendarForUser(user.getUserId());

        return eventRepository.findByCalendar_CalendarIdOrderByStartAtAsc(calendar.getCalendarId())
                .stream()
                .map(this::toGetEventResponse)
                .toList();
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
        if (req.description() != null) {
            event.setDescription(req.description());
        }
        if (req.startAt() != null) {
            event.setStartAt(req.startAt());
        }
        if (req.endAt() != null) {
            event.setEndAt(req.endAt());
        }
        if (req.color() != null) {
            event.setColor(req.color());
        }

        validateTimeRange(event.getStartAt(), event.getEndAt());
        return eventRepository.save(event);
    }

    @Transactional
    public void updateSeries(String email, UUID eventId, UpdateEventRequest req) {
        User user = requireUserByEmail(email);
        Calendar calendar = requireCalendarForUser(user.getUserId());

        CalendarEvent baseEvent = eventRepository
                .findByEventIdAndCalendar_CalendarId(eventId, calendar.getCalendarId())
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));

        if (!baseEvent.isRecurring() || baseEvent.getRecurrenceGroupId() == null) {
            throw new IllegalArgumentException("Event is not part of a recurring series");
        }

        List<CalendarEvent> seriesEvents = eventRepository.findByCalendar_CalendarIdAndRecurrenceGroupId(
                calendar.getCalendarId(),
                baseEvent.getRecurrenceGroupId()
        );

        if (seriesEvents.isEmpty()) {
            throw new IllegalArgumentException("Recurring series not found");
        }

        Long startShiftSeconds = null;
        Long endShiftSeconds = null;

        if (req.startAt() != null) {
            startShiftSeconds = req.startAt().toEpochSecond() - baseEvent.getStartAt().toEpochSecond();
        }
        if (req.endAt() != null) {
            endShiftSeconds = req.endAt().toEpochSecond() - baseEvent.getEndAt().toEpochSecond();
        }

        for (CalendarEvent event : seriesEvents) {
            if (req.title() != null) event.setTitle(req.title().trim());
            if (req.location() != null) event.setLocation(req.location());
            if (req.description() != null) event.setDescription(req.description());
            if (req.color() != null) event.setColor(req.color());
            if (startShiftSeconds != null) {
                event.setStartAt(event.getStartAt().plusSeconds(startShiftSeconds));
            }
            if (endShiftSeconds != null) {
                event.setEndAt(event.getEndAt().plusSeconds(endShiftSeconds));
            }
            validateTimeRange(event.getStartAt(), event.getEndAt());
        }

        eventRepository.saveAll(seriesEvents);
    }

    @Transactional
    public void deleteEvent(String email, UUID eventId) {
        User user = requireUserByEmail(email);
        Calendar calendar = requireCalendarForUser(user.getUserId());

        CalendarEvent event = eventRepository
                .findByEventIdAndCalendar_CalendarId(eventId, calendar.getCalendarId())
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));

        if (RSVP_SOURCE_TYPE.equals(event.getSourceType()) && event.getPostId() != null) {
            postRsvpRepository.deleteByPostIdAndUserId(event.getPostId(), user.getUserId());
        }

        eventRepository.delete(event);
    }

    @Transactional
    public void deleteSeries(String email, UUID eventId) {
        User user = requireUserByEmail(email);
        Calendar calendar = requireCalendarForUser(user.getUserId());

        CalendarEvent event = eventRepository
                .findByEventIdAndCalendar_CalendarId(eventId, calendar.getCalendarId())
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));

        if (!event.isRecurring() || event.getRecurrenceGroupId() == null) {
            throw new IllegalArgumentException("Event is not part of a recurring series");
        }

        long deleted = eventRepository.deleteByCalendar_CalendarIdAndRecurrenceGroupId(
                calendar.getCalendarId(),
                event.getRecurrenceGroupId()
        );

        if (deleted == 0) {
            throw new IllegalArgumentException("Recurring series not found");
        }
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
                String baseUid = rawEvent.get("UID");
                String rrule = rawEvent.get("RRULE");

                OffsetDateTime baseStartAt = parseIcsDateTime(
                        rawEvent.get("DTSTART"),
                        rawEvent.get("DTSTART_TZID")
                );
                OffsetDateTime baseEndAt = parseIcsDateTime(
                        rawEvent.get("DTEND"),
                        rawEvent.get("DTEND_TZID")
                );

                if (baseStartAt == null) continue;
                if (baseEndAt == null) baseEndAt = baseStartAt.plusHours(1);

                validateTimeRange(baseStartAt, baseEndAt);

                List<OccurrenceWindow> occurrences = expandOccurrences(
                        baseStartAt,
                        baseEndAt,
                        rrule,
                        rawEvent.get("EXDATE")
                );

                String recurrenceGroupId = baseUid != null && !baseUid.isBlank()
                        ? baseUid
                        : UuidCreator.getTimeOrderedEpoch().toString();

                for (OccurrenceWindow occurrence : occurrences) {
                    String occurrenceExternalUid = buildOccurrenceExternalUid(baseUid, occurrence.startAt());

                    CalendarEvent event;

                    if (occurrenceExternalUid != null) {
                        event = eventRepository
                                .findByCalendar_CalendarIdAndExternalUid(calendar.getCalendarId(), occurrenceExternalUid)
                                .orElseGet(() -> new CalendarEvent(
                                        UuidCreator.getTimeOrderedEpoch(),
                                        calendar,
                                        title,
                                        location,
                                        description,
                                        occurrenceExternalUid,
                                        "ics_import",
                                        rrule != null,
                                        recurrenceGroupId,
                                        rrule,
                                        occurrence.startAt(),
                                        occurrence.endAt()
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
                                rrule != null,
                                recurrenceGroupId,
                                rrule,
                                occurrence.startAt(),
                                occurrence.endAt()
                        );
                    }

                    event.setTitle(title);
                    event.setLocation(location);
                    event.setDescription(description);
                    event.setSourceType("ics_import");
                    event.setRecurring(rrule != null);
                    event.setRecurrenceGroupId(recurrenceGroupId);
                    event.setRrule(rrule);
                    event.setStartAt(occurrence.startAt());
                    event.setEndAt(occurrence.endAt());

                    eventRepository.save(event);
                    importedCount++;
                }
            }

            return importedCount;
        } catch (Exception exception) {
            throw new IllegalArgumentException("Failed to parse ICS file: " + exception.getMessage());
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

    private GetEventResponse toGetEventResponse(CalendarEvent event) {
        return new GetEventResponse(
                event.getEventId(),
                event.getCalendar().getCalendarId(),
                event.getTitle(),
                event.getLocation(),
                event.getDescription(),
                event.getColor(),
                event.getStartAt(),
                event.getEndAt(),
                event.isRecurring(),
                event.getRecurrenceGroupId()
        );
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
                if (currentEvent != null) events.add(currentEvent);
                currentEvent = null;
                continue;
            }
            if (currentEvent == null) continue;

            int colonIndex = line.indexOf(':');
            if (colonIndex < 0) continue;

            String rawKey = line.substring(0, colonIndex).trim();
            String value = line.substring(colonIndex + 1).trim();

            String key;
            String tzid = null;

            if (rawKey.contains(";")) {
                key = rawKey.substring(0, rawKey.indexOf(';'));
                String paramsPart = rawKey.substring(rawKey.indexOf(';') + 1);
                for (String param : paramsPart.split(";")) {
                    if (param.toUpperCase().startsWith("TZID=")) {
                        tzid = param.substring(5).trim();
                    }
                }
            } else {
                key = rawKey;
            }

            if (tzid != null) currentEvent.put(key + "_TZID", tzid);

            currentEvent.merge(
                    key,
                    unescapeIcsText(value),
                    (existing, incoming) -> existing + "," + incoming
            );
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
        if (value == null) return null;
        return value
                .replace("\\n", "\n")
                .replace("\\N", "\n")
                .replace("\\,", ",")
                .replace("\\;", ";")
                .replace("\\\\", "\\");
    }

    private OffsetDateTime parseIcsDateTime(String value) {
        return parseIcsDateTime(value, null);
    }

    private OffsetDateTime parseIcsDateTime(String value, String tzid) {
        if (value == null || value.isBlank()) return null;

        try {
            if (value.matches("^\\d{8}$")) {
                LocalDate localDate = LocalDate.parse(value, DateTimeFormatter.BASIC_ISO_DATE);
                ZoneId zone = resolveZone(tzid);
                return localDate.atStartOfDay(zone).toOffsetDateTime();
            }

            if (value.endsWith("Z")) {
                DateTimeFormatter utcFormatter = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmssX");
                return OffsetDateTime.parse(value, utcFormatter);
            }

            LocalDateTime localDateTime = LocalDateTime.parse(
                    value,
                    DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss")
            );
            ZoneId zone = resolveZone(tzid);
            return localDateTime.atZone(zone).toOffsetDateTime();

        } catch (Exception exception) {
            return null;
        }
    }

    private ZoneId resolveZone(String tzid) {
        if (tzid != null && !tzid.isBlank()) {
            try {
                return ZoneId.of(tzid);
            } catch (Exception ignored) {}
        }
        return ZoneId.systemDefault();
    }

    private List<OccurrenceWindow> expandOccurrences(
            OffsetDateTime baseStartAt,
            OffsetDateTime baseEndAt,
            String rrule,
            String exdateRaw
    ) {
        List<OccurrenceWindow> occurrences = new ArrayList<>();
        Set<OffsetDateTime> excludedStarts = parseExdates(exdateRaw);

        if (rrule == null || rrule.isBlank()) {
            if (!excludedStarts.contains(baseStartAt)) {
                occurrences.add(new OccurrenceWindow(baseStartAt, baseEndAt));
            }
            return occurrences;
        }

        Map<String, String> rruleMap = parseRrule(rrule);
        String frequency = rruleMap.get("FREQ");

        if (frequency == null) {
            if (!excludedStarts.contains(baseStartAt)) {
                occurrences.add(new OccurrenceWindow(baseStartAt, baseEndAt));
            }
            return occurrences;
        }

        int interval = parsePositiveInt(rruleMap.get("INTERVAL"), 1);
        Integer count = parseNullablePositiveInt(rruleMap.get("COUNT"));
        OffsetDateTime until = parseIcsDateTime(rruleMap.get("UNTIL"));

        OffsetDateTime currentStart = baseStartAt;
        OffsetDateTime currentEnd = baseEndAt;
        int generated = 0;

        while (generated < MAX_RECURRING_OCCURRENCES) {
            if (count != null && generated >= count) break;
            if (until != null && currentStart.isAfter(until)) break;

            if (!excludedStarts.contains(currentStart)) {
                occurrences.add(new OccurrenceWindow(currentStart, currentEnd));
            }

            generated++;

            switch (frequency) {
                case "DAILY" -> {
                    currentStart = currentStart.plusDays(interval);
                    currentEnd = currentEnd.plusDays(interval);
                }
                case "WEEKLY" -> {
                    currentStart = currentStart.plusWeeks(interval);
                    currentEnd = currentEnd.plusWeeks(interval);
                }
                case "MONTHLY" -> {
                    currentStart = currentStart.plusMonths(interval);
                    currentEnd = currentEnd.plusMonths(interval);
                }
                default -> { return occurrences; }
            }
        }

        return occurrences;
    }

    private Map<String, String> parseRrule(String rrule) {
        Map<String, String> map = new HashMap<>();
        String[] parts = rrule.split(";");

        for (String part : parts) {
            int equalsIndex = part.indexOf('=');
            if (equalsIndex < 0) continue;
            String key = part.substring(0, equalsIndex).trim().toUpperCase();
            String value = part.substring(equalsIndex + 1).trim();
            map.put(key, value);
        }

        return map;
    }

    private Set<OffsetDateTime> parseExdates(String exdateRaw) {
        Set<OffsetDateTime> exdates = new HashSet<>();
        if (exdateRaw == null || exdateRaw.isBlank()) return exdates;

        String[] parts = exdateRaw.split(",");
        for (String part : parts) {
            OffsetDateTime parsed = parseIcsDateTime(part.trim());
            if (parsed != null) exdates.add(parsed);
        }

        return exdates;
    }

    private int parsePositiveInt(String raw, int fallback) {
        try {
            if (raw == null) return fallback;
            int parsed = Integer.parseInt(raw);
            return parsed > 0 ? parsed : fallback;
        } catch (Exception exception) {
            return fallback;
        }
    }

    private Integer parseNullablePositiveInt(String raw) {
        try {
            if (raw == null) return null;
            int parsed = Integer.parseInt(raw);
            return parsed > 0 ? parsed : null;
        } catch (Exception exception) {
            return null;
        }
    }

    private String buildOccurrenceExternalUid(String baseUid, OffsetDateTime occurrenceStart) {
        if (baseUid == null || baseUid.isBlank()) return null;
        return baseUid + "__" + occurrenceStart.toInstant();
    }

    private record OccurrenceWindow(OffsetDateTime startAt, OffsetDateTime endAt) {}
}