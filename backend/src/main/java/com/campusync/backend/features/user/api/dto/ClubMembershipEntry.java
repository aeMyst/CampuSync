package com.campusync.backend.features.user.api.dto;

import java.util.UUID;

/** A single active club membership belonging to the current user. */
public record ClubMembershipEntry(UUID clubId, String clubName, String role) {
}
