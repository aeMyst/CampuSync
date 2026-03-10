package com.campusync.backend.features.su.persistence;

import com.campusync.backend.common.enums.ApprovalStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/**
 * Represents a Student Union (SU) tied to a specific university.
 * An SU starts in PENDING status and must be approved before it is active.
 */
@Entity
@Table(name = "student_unions")
public class StudentUnion {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "university_id", nullable = false)
    private UUID universityId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ApprovalStatus status;

    protected StudentUnion() {
    }

    public StudentUnion(UUID id, String name, UUID universityId, ApprovalStatus status) {
        this.id = id;
        this.name = name;
        this.universityId = universityId;
        this.status = status;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public UUID getUniversityId() {
        return universityId;
    }

    public void setUniversityId(UUID universityId) {
        this.universityId = universityId;
    }

    public ApprovalStatus getStatus() {
        return status;
    }

    public void setStatus(ApprovalStatus status) {
        this.status = status;
    }
}

