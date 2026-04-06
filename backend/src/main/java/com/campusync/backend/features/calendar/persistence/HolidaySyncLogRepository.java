package com.campusync.backend.features.calendar.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

public interface HolidaySyncLogRepository extends JpaRepository<HolidaySyncLog, Integer> {
}
