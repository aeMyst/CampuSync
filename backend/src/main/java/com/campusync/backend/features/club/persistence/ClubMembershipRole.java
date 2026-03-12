package com.campusync.backend.features.club.persistence;

/**
 * Roles a user can hold within a Club membership.
 *
 * <ul>
 *   <li>{@link #CLUB_PRESIDENT} – President (initial role assigned on club creation)</li>
 *   <li>{@link #CLUB_EXEC}      – Executive member</li>
 *   <li>{@link #CLUB_MEMBER}    – Regular member</li>
 * </ul>
 */
public enum ClubMembershipRole {
    CLUB_PRESIDENT,
    CLUB_EXEC,
    CLUB_MEMBER
}
