package com.campusync.backend.features.su.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentUnionRepository extends JpaRepository<StudentUnion, UUID> {
}
