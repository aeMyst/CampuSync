package com.campusync.backend.features.calendar.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "canada_holiday")
public class CanadaHoliday {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false)
    private UUID id;

    // Denormalised year column to support the per-year idempotency check without a join.
    @Column(name = "year", nullable = false)
    private int year;

    // Retained for traceability back to the upstream API record in case of re-sync needs.
    @Column(name = "api_holiday_id", nullable = false)
    private int apiHolidayId;

    @Column(name = "name_en", nullable = false, length = 255)
    private String nameEn;

    // Nullable — the API occasionally omits French names for territorial observations.
    @Column(name = "name_fr", length = 255)
    private String nameFr;

    // The legislated date of the holiday, which may fall on a weekend.
    @Column(name = "date", nullable = false)
    private LocalDate date;

    // The Monday/Friday the holiday is observed when date falls on a weekend.
    // This is what we surface in the UI and use as the calendar event date.
    @Column(name = "observed_date", nullable = false)
    private LocalDate observedDate;

    protected CanadaHoliday() {
    }

    public CanadaHoliday(int year, int apiHolidayId, String nameEn, String nameFr, LocalDate date, LocalDate observedDate) {
        this.year = year;
        this.apiHolidayId = apiHolidayId;
        this.nameEn = nameEn;
        this.nameFr = nameFr;
        this.date = date;
        this.observedDate = observedDate;
    }

    public UUID getId() { return id; }
    public int getYear() { return year; }
    public int getApiHolidayId() { return apiHolidayId; }
    public String getNameEn() { return nameEn; }
    public String getNameFr() { return nameFr; }
    public LocalDate getDate() { return date; }
    public LocalDate getObservedDate() { return observedDate; }
}
