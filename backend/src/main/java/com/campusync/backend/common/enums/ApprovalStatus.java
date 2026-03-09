package com.campusync.backend.common.enums;

/**
 * Shared approval lifecycle status used across university registrations and student unions.
 *
 * <ul>
 *   <li>{@link #PENDING}  – Awaiting review / activation</li>
 *   <li>{@link #APPROVED} – Request accepted</li>
 *   <li>{@link #DENIED}   – Request rejected</li>
 * </ul>
 */
public enum ApprovalStatus {
    PENDING,
    APPROVED,
    DENIED
}
