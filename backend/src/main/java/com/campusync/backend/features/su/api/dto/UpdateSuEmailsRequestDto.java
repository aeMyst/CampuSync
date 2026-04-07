package com.campusync.backend.features.su.api.dto;

public record UpdateSuEmailsRequestDto(
        String primaryEmail,
        String contactEmail
) {}