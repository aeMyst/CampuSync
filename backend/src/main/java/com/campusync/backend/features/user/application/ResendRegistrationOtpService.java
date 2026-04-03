package com.campusync.backend.features.user.application;

import com.campusync.backend.features.user.api.dto.ResendRegistrationOtpRequest;
import com.campusync.backend.features.user.api.dto.ResendRegistrationOtpResponse;
import com.campusync.backend.features.user.persistence.UserEmailVerification;
import com.campusync.backend.features.user.persistence.UserEmailVerificationRepository;
import com.campusync.backend.features.university.exceptions.OtpCooldownException;
import com.campusync.backend.features.university.exceptions.VerificationAlreadyUsedException;
import com.campusync.backend.features.university.exceptions.VerificationNotFoundException;
import com.campusync.backend.infrastructure.email.SmtpEmailService;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.OffsetDateTime;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ResendRegistrationOtpService {

    private static final int OTP_COOLDOWN_SECONDS = 60;
    private static final int OTP_EXPIRY_MINUTES = 15;

    private final UserEmailVerificationRepository verificationRepository;
    private final SmtpEmailService emailService;
    private final SecureRandom secureRandom = new SecureRandom();

    public ResendRegistrationOtpService(
            UserEmailVerificationRepository verificationRepository,
            SmtpEmailService emailService
    ) {
        this.verificationRepository = verificationRepository;
        this.emailService = emailService;
    }

    @Transactional
    public ResendRegistrationOtpResponse resend(ResendRegistrationOtpRequest request) {
        UserEmailVerification verification = verificationRepository.findById(request.verificationId())
                .orElseThrow(() -> new VerificationNotFoundException(request.verificationId()));

        if (verification.isVerified()) {
            throw new VerificationAlreadyUsedException();
        }

        long secondsSince = Duration.between(verification.getCreatedAt(), OffsetDateTime.now()).getSeconds();
        if (secondsSince < OTP_COOLDOWN_SECONDS) {
            throw new OtpCooldownException();
        }

        String plainOtp = generateOtp();
        OffsetDateTime now = OffsetDateTime.now();
        // Mutate the existing row in-place so the verificationId in the client URL stays valid.
        // Rotating the row would invalidate the link the user is already on.
        verification.setOtpCode(RegisterUserService.hashOtp(plainOtp));
        verification.setExpiresAt(now.plusMinutes(OTP_EXPIRY_MINUTES));
        // Reset createdAt to now — it doubles as the cooldown cursor for the next resend check.
        verification.setCreatedAt(now);
        verificationRepository.save(verification);

        emailService.sendUserRegistrationOtpEmail(verification.getEmail(), plainOtp);

        return new ResendRegistrationOtpResponse(verification.getId(), "A new verification code has been sent to your email");
    }

    private String generateOtp() {
        int code = 100_000 + secureRandom.nextInt(900_000);
        return String.valueOf(code);
    }
}
