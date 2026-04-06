package com.campusync.backend.features.calendar.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * Tracks which years have already been fetched from the canada-holidays.ca API.
 * A row for year Y means that year's federal holidays are fully persisted —
 * used as a cheap existsById guard to keep the sync idempotent across restarts.
 */
@Entity
@Table(name = "holiday_sync_log")
public class HolidaySyncLog {

    // The calendar year is the natural PK — we only ever sync once per year.
    @Id
    @Column(name = "year", nullable = false)
    private int year;

    @Column(name = "synced_at", nullable = false)
    private Instant syncedAt;

    protected HolidaySyncLog() {
    }

    public HolidaySyncLog(int year, Instant syncedAt) {
        this.year = year;
        this.syncedAt = syncedAt;
    }

    public int getYear() { return year; }
    public Instant getSyncedAt() { return syncedAt; }
}
