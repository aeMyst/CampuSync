package com.campusync.backend.features.university.api.dto;

import java.util.UUID;

public record PublicUniversityDto(
        UUID id,
        String universityName,
        String emailDomain,
        String color
) {}
