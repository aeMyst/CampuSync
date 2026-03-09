package com.campusync.backend.features.calendar.persistence;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CalendarRepository extends JpaRepository<Calendar, UUID> {
    Optional<Calendar> findByCalendarIdAndUserId(UUID calendarId, UUID userId);
    Optional<Calendar> findByUserId(UUID userId);
    boolean existsByUserId(UUID userId);
}