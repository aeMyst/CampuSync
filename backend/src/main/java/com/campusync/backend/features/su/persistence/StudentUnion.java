package com.campusync.backend.features.su.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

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

    protected StudentUnion() {
    }

    public StudentUnion(UUID id, String name, UUID universityId) {
        this.id = id;
        this.name = name;
        this.universityId = universityId;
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
}

