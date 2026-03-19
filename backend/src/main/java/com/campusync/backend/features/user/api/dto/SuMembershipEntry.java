package com.campusync.backend.features.user.api.dto;

import java.util.UUID;

/** A single active Student Union membership belonging to the current user. */
public record SuMembershipEntry(UUID suId, String suName, String role) {
}
