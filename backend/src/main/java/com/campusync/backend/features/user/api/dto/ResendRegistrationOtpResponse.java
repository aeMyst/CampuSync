package com.campusync.backend.features.user.api.dto;

import java.util.UUID;

public record ResendRegistrationOtpResponse(UUID verificationId, String message) {}
