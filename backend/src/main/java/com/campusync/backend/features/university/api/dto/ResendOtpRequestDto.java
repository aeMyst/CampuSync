package com.campusync.backend.features.university.api.dto;

import java.util.UUID;

public record ResendOtpRequestDto(UUID verificationId) {
}
