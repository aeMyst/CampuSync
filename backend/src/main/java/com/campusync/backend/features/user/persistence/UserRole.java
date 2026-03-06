package com.campusync.backend.features.user.persistence;

/**
 * Defines user types and their associated authorities within the system.
 *
 * <ul>
 *   <li>{@link #ADMIN}     – Full system access; can manage all users, clubs, and events.</li>
 *   <li>{@link #PRESIDENT} – Club-level authority; can manage their own club and its events.</li>
 *   <li>{@link #SU}        – Student Union authority; can approve clubs and SU-level resources.</li>
 *   <li>{@link #USER}      – Default role; read access, join clubs, and RSVP to events.</li>
 * </ul>
 */
public enum UserRole {
    ADMIN,
    PRESIDENT,
    SU,
    USER
}
