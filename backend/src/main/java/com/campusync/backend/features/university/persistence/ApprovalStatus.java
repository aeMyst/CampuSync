package com.campusync.backend.features.university.persistence;

/**
 * Represents the approval lifecycle state of a university registration request.
 *
 * <ul>
 *   <li>{@link #PENDING}  – Awaiting review</li>
 *   <li>{@link #APPROVED} – Request accepted</li>
 *   <li>{@link #DENIED}   – Request rejected</li>
 * </ul>
 */
public enum ApprovalStatus {
    PENDING,
    APPROVED,
    DENIED
}
