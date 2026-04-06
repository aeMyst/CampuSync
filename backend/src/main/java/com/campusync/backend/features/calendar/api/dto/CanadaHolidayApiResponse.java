package com.campusync.backend.features.calendar.api.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

/**
 * Deserialization wrapper for the canada-holidays.ca /api/v1/holidays response.
 * The API returns both federal and provincial holidays in the same payload;
 * we filter to federal-only after deserialization (federal == 1).
 */
public record CanadaHolidayApiResponse(
        @JsonProperty("holidays") List<CanadaHolidayApiItem> holidays
) {
    /**
     * {@code federal} is an integer flag (0 or 1), not a boolean — the API does not
     * use a JSON boolean for this field, so we keep it as int to avoid mapping errors.
     * {@code observedDate} differs from {@code date} when a holiday falls on a weekend;
     * we store both but only surface observedDate in the UI.
     */
    public record CanadaHolidayApiItem(
            @JsonProperty("id") int id,
            @JsonProperty("date") String date,
            @JsonProperty("nameEn") String nameEn,
            @JsonProperty("nameFr") String nameFr,
            @JsonProperty("federal") int federal,
            @JsonProperty("observedDate") String observedDate
    ) {}
}
