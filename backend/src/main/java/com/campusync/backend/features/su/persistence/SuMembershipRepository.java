package com.campusync.backend.features.su.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SuMembershipRepository extends JpaRepository<SuMembership, UUID> {
}
