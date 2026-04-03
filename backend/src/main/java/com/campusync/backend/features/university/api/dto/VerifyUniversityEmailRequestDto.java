package com.campusync.backend.features.university.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.util.UUID;

public record VerifyUniversityEmailRequestDto(
        UUID verificationId,

        @NotBlank(message = "otpCode is required")
        @Pattern(regexp = "\\d{6}", message = "otpCode must be exactly 6 digits")
        String otpCode
) {
}
