package com.campusync.backend.features.calendar.application;

import com.campusync.backend.features.calendar.api.dto.CanadaHolidayApiResponse;
import com.campusync.backend.features.calendar.persistence.CanadaHoliday;
import com.campusync.backend.features.calendar.persistence.CanadaHolidayRepository;
import com.campusync.backend.features.calendar.persistence.HolidaySyncLog;
import com.campusync.backend.features.calendar.persistence.HolidaySyncLogRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Year;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

/**
 * Fetches federal Canadian holidays from canada-holidays.ca and persists them once per year.
 *
 * <p>Sync is triggered in two ways:
 * <ul>
 *   <li>On startup via {@link ApplicationReadyEvent} — covers the case where the app is
 *       first deployed mid-year and no data exists yet.</li>
 *   <li>On Jan 1 at midnight via a cron job — populates the new year before anyone loads
 *       the calendar on the first day.</li>
 * </ul>
 * Both paths delegate to {@link #syncHolidaysForYear(int)}, which is idempotent:
 * if a {@link HolidaySyncLog} row already exists for that year no API call is made.
 */
@Service
public class HolidaySyncService {

    private static final Logger log = LoggerFactory.getLogger(HolidaySyncService.class);

    private final CanadaHolidayRepository canadaHolidayRepository;
    private final HolidaySyncLogRepository holidaySyncLogRepository;
    private final RestClient restClient;

    public HolidaySyncService(
            CanadaHolidayRepository canadaHolidayRepository,
            HolidaySyncLogRepository holidaySyncLogRepository
    ) {
        this.canadaHolidayRepository = canadaHolidayRepository;
        this.holidaySyncLogRepository = holidaySyncLogRepository;
        // RestClient is built here rather than injected so we avoid adding a named bean
        // that could conflict with other RestClient usages elsewhere in the application.
        this.restClient = RestClient.builder()
                .baseUrl("https://canada-holidays.ca")
                .build();
    }

    @Transactional
    public void syncHolidaysForYear(int year) {
        // Guard against re-syncing: a log row for this year means holidays are already stored.
        if (holidaySyncLogRepository.existsById(year)) {
            log.info("Canada holidays for {} already synced — skipping", year);
            return;
        }

        CanadaHolidayApiResponse response = restClient.get()
                .uri("/api/v1/holidays?year={year}", year)
                .retrieve()
                .body(CanadaHolidayApiResponse.class);

        if (response == null || response.holidays() == null) {
            log.warn("No holiday data returned for year {}", year);
            return;
        }

        // The API returns both federal and provincial holidays; we only want federal ones
        // (federal == 1). Provincial holidays vary by province and are not universally observed.
        List<CanadaHoliday> holidays = response.holidays().stream()
                .filter(item -> item.federal() == 1)
                .map(item -> new CanadaHoliday(
                        year,
                        item.id(),
                        item.nameEn(),
                        item.nameFr(),
                        LocalDate.parse(item.date()),
                        LocalDate.parse(item.observedDate())
                ))
                .toList();

        canadaHolidayRepository.saveAll(holidays);
        // Write the sync log after saving holidays so a partial failure doesn't leave a
        // phantom log entry that would prevent a retry on the next restart.
        holidaySyncLogRepository.save(new HolidaySyncLog(year, Instant.now()));

        log.info("Synced {} Canada holidays for year {}", holidays.size(), year);
    }

    // Runs at midnight on January 1st to ensure new-year holidays are populated before
    // users view the calendar. @EnableScheduling is already active on BackendApplication.
    @Scheduled(cron = "0 0 0 1 1 *")
    public void syncCurrentYear() {
        syncHolidaysForYear(Year.now().getValue());
    }

    // Catches the case where the app is deployed for the first time partway through a year.
    @EventListener(ApplicationReadyEvent.class)
    public void onStartup() {
        syncHolidaysForYear(Year.now().getValue());
    }
}
