package com.campusync.backend.features.university.application;

import com.campusync.backend.features.university.api.dto.ResendOtpRequestDto;
import com.campusync.backend.features.university.api.dto.ResendOtpResponseDto;
import com.campusync.backend.features.university.exceptions.OtpCooldownException;
import com.campusync.backend.features.university.exceptions.VerificationAlreadyUsedException;
import com.campusync.backend.features.university.exceptions.VerificationNotFoundException;
import com.campusync.backend.features.university.persistence.UniversityVerification;
import com.campusync.backend.features.university.persistence.UniversityVerificationRepository;
import com.campusync.backend.infrastructure.email.SmtpEmailService;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.OffsetDateTime;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ResendUniversityOtpService {

    private static final int OTP_COOLDOWN_SECONDS = 60;
    private static final int OTP_EXPIRY_MINUTES = 15;

    private final UniversityVerificationRepository verificationRepository;
    private final SmtpEmailService emailService;
    private final SecureRandom secureRandom = new SecureRandom();

    public ResendUniversityOtpService(
            UniversityVerificationRepository verificationRepository,
            SmtpEmailService emailService
    ) {
        this.verificationRepository = verificationRepository;
        this.emailService = emailService;
    }

    @Transactional
    public ResendOtpResponseDto resend(ResendOtpRequestDto request) {
        UniversityVerification verification = verificationRepository.findById(request.verificationId())
                .orElseThrow(() -> new VerificationNotFoundException(request.verificationId()));

        if (verification.isVerified()) {
            throw new VerificationAlreadyUsedException();
        }

        // createdAt is updated on each resend, so it always reflects when the last OTP was issued.
        // This doubles as the cooldown baseline — no separate field needed.
        long secondsSince = Duration.between(verification.getCreatedAt(), OffsetDateTime.now()).getSeconds();
        if (secondsSince < OTP_COOLDOWN_SECONDS) {
            throw new OtpCooldownException();
        }

        // Replace the existing hashed OTP and extend the expiry window from now.
        String plainOtp = generateOtp();
        OffsetDateTime now = OffsetDateTime.now();
        verification.setOtpCode(InitiateUniversityVerificationService.hashOtp(plainOtp));
        verification.setExpiresAt(now.plusMinutes(OTP_EXPIRY_MINUTES));
        verification.setCreatedAt(now);
        verificationRepository.save(verification);

        emailService.sendOtpEmail(verification.getUniversityEmail(), plainOtp, verification.getUniversityName());

        return new ResendOtpResponseDto(verification.getId(), "A new verification code has been sent to your email");
    }

    private String generateOtp() {
        int code = 100_000 + secureRandom.nextInt(900_000);
        return String.valueOf(code);
    }
}
