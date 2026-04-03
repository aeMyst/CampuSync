package com.campusync.backend.features.user.persistence;

import com.campusync.backend.common.enums.UserVerificationStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** Application user. {@code lastName} is optional. Passwords are stored bcrypt-encoded. */
@Entity
@Table(name = "users")
public class User {

    @Id
    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Column(name = "password", nullable = false)
    private String password;

    @Column(name = "email", nullable = false, unique = true)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private UserRole role;

    @Column(name = "avatar_url", length = 512)
    private String avatarUrl;

    @Column(name = "avatar_path", length = 512)
    private String avatarPath;

    /**
     * The Java field default is {@code UNVERIFIED}, which applies to all new accounts
     * created through the application. The DB column carries a default of {@code 'VERIFIED'}
     * so that rows inserted before this column existed (e.g. in tests or migrations that
     * bypass JPA) are treated as fully verified rather than locked out.
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", nullable = false)
    private UserVerificationStatus verificationStatus = UserVerificationStatus.UNVERIFIED;

    protected User() {
    }

    public User(UUID userId, String firstName, String lastName, String password, String email, UserRole role) {
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.password = password;
        this.email = email;
        this.role = role;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public UserRole getRole() {
        return role;
    }

    public void setRole(UserRole role) {
        this.role = role;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }

    public String getAvatarPath() {
        return avatarPath;
    }

    public void setAvatarPath(String avatarPath) {
        this.avatarPath = avatarPath;
    }

    public UserVerificationStatus getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(UserVerificationStatus verificationStatus) {
        this.verificationStatus = verificationStatus;
    }
}