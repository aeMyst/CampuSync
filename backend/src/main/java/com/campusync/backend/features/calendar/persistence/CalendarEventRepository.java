package com.campusync.backend.features.calendar.persistence;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CalendarEventRepository extends JpaRepository<CalendarEvent, UUID> {

    List<CalendarEvent> findByCalendar_CalendarIdOrderByStartAtAsc(UUID calendarId);

    List<CalendarEvent> findByCalendar_CalendarIdAndStartAtBetweenOrderByStartAtAsc(
            UUID calendarId,
            OffsetDateTime from,
            OffsetDateTime to
    );

    Optional<CalendarEvent> findByEventIdAndCalendar_CalendarId(UUID eventId, UUID calendarId);

    Optional<CalendarEvent> findByCalendar_CalendarIdAndExternalUid(UUID calendarId, String externalUid);

    List<CalendarEvent> findByCalendar_CalendarIdAndRecurrenceGroupId(UUID calendarId, String recurrenceGroupId);

    long deleteByEventIdAndCalendar_CalendarId(UUID eventId, UUID calendarId);

    long deleteByCalendar_CalendarIdAndRecurrenceGroupId(UUID calendarId, String recurrenceGroupId);
}