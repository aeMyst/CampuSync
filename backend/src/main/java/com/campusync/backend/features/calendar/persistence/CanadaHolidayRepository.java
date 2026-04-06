package com.campusync.backend.features.calendar.persistence;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CanadaHolidayRepository extends JpaRepository<CanadaHoliday, UUID> {
    List<CanadaHoliday> findByYear(int year);
}
