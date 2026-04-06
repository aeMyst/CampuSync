package com.campusync.backend.features.calendar.api.dto;

import java.time.LocalDate;
import java.util.UUID;

public record CanadaHolidayDto(
        UUID id,
        String nameEn,
        String nameFr,
        LocalDate date,
        LocalDate observedDate
) {}
