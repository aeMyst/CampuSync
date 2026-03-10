package com.campusync.backend.features.club.exceptions;

import java.util.UUID;

/** Thrown when a club lookup by ID yields no result. */
public class ClubNotFoundException extends RuntimeException {

    public ClubNotFoundException(UUID clubId) {
        super("Club not found: " + clubId);
    }
}
