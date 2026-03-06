package com.campusync.backend.features.user.persistence;

/**
 * Defines user types and their associated authorities within the system.
 *
 * <ul>
 *   <li>{@link #ADMIN}     – Full system access</li>
 *   <li>{@link #USER}      – Default role</li>
 * </ul>
 */
public enum UserRole {
    ADMIN,
    USER
}
