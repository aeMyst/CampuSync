package com.campusync.backend.features.club.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ClubTagRepository extends JpaRepository<ClubTag, UUID> {

    List<ClubTag> findByClubId(UUID clubId);
}
