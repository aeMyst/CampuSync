package com.campusync.backend.features.su.persistence;

/**
 * Roles a user can hold within a Student Union membership.
 *
 * <ul>
 *   <li>{@link #SU_MEMBER}    – Regular member</li>
 *   <li>{@link #SU_EXEC}      – Executive member</li>
 *   <li>{@link #SU_PRESIDENT} – President (first member seeded on university approval)</li>
 * </ul>
 */
public enum SuMembershipRole {
    SU_MEMBER,
    SU_EXEC,
    SU_PRESIDENT
}
