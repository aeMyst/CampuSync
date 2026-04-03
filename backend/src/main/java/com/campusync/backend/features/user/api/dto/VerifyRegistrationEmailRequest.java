package com.campusync.backend.features.user.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.util.UUID;

public record VerifyRegistrationEmailRequest(
        UUID verificationId,
        @NotBlank @Pattern(regexp = "\\d{6}", message = "OTP must be a 6-digit number") String otpCode
) {}
