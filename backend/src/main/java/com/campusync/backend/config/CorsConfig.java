package com.campusync.backend.config;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * Browser clients on Vite (localhost / 127.0.0.1). Optional extra origins from {@code CORS_ALLOWED_ORIGINS}.
 * <p>
 * Note: {@code allowedHeaders("*")} with {@code allowCredentials(true)} is invalid for credentialed CORS
 * we list headers explicitly.
 */
@Configuration
public class CorsConfig {

      private static final List<String> DEFAULT_DEV_ORIGINS = List.of(
            "http://localhost:5173",
            "http://localhost:5174",
            "http://127.0.0.1:5173",
            "http://127.0.0.1:5174"); // could remove 5174, just make sure to only have either docker running or vite running, not both

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${CORS_ALLOWED_ORIGINS:}") String extraOrigins) {
        LinkedHashSet<String> merged = new LinkedHashSet<>(DEFAULT_DEV_ORIGINS);
        if (extraOrigins != null && !extraOrigins.isBlank()) {
            Arrays.stream(extraOrigins.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .forEach(merged::add);
        }

        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.copyOf(merged));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(
                List.of(
                        HttpHeaders.AUTHORIZATION,
                        HttpHeaders.CONTENT_TYPE,
                        HttpHeaders.ACCEPT,
                        HttpHeaders.ORIGIN,
                        "X-Requested-With"));
        config.setExposedHeaders(List.of(HttpHeaders.AUTHORIZATION));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
