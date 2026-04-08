package com.campusync.backend.config;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Typed binding for the {@code app.*} configuration namespace.
 *
 * <p>Properties are sourced from {@code application.yaml} and may be overridden
 * via environment variables using Spring Boot's relaxed-binding rules
 * (e.g. {@code BYPASS_EMAIL_FEATURE=true} maps to {@code app.bypass-email-feature}).
 */
@Component
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private static final Logger log = LoggerFactory.getLogger(AppProperties.class);

    /**
     * When {@code true}, OTP gates are removed from registration flows, any code is
     * accepted for university email verification, and password-reset responses include
     * the reset URL directly in the API response body.
     *
     * <p><strong>Not for production use.</strong> Set via {@code BYPASS_EMAIL_FEATURE=true}
     * only in development environments where an SMTP server is unavailable.
     */
    private boolean bypassEmailFeature;

    @PostConstruct
    void warnIfBypassEnabled() {
        if (bypassEmailFeature) {
            log.warn("BYPASS_EMAIL_FEATURE is enabled — not recommended for production.");
        }
    }

    public boolean isBypassEmailFeature() {
        return bypassEmailFeature;
    }

    public void setBypassEmailFeature(boolean bypassEmailFeature) {
        this.bypassEmailFeature = bypassEmailFeature;
    }
}
