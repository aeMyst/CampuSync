package com.campusync.backend.features.user.application;

import com.campusync.backend.common.enums.UserVerificationStatus;
import com.campusync.backend.config.AppProperties;
import com.campusync.backend.features.user.api.dto.VerifyRegistrationEmailRequest;
import com.campusync.backend.features.user.api.dto.VerifyRegistrationEmailResponse;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserEmailVerification;
import com.campusync.backend.features.user.persistence.UserEmailVerificationRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.university.exceptions.OtpExpiredException;
import com.campusync.backend.features.university.exceptions.OtpInvalidException;
import com.campusync.backend.features.university.exceptions.VerificationAlreadyUsedException;
import com.campusync.backend.features.university.exceptions.VerificationNotFoundException;
import com.campusync.backend.security.JwtService;
import java.time.OffsetDateTime;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VerifyRegistrationEmailService {

    private final UserEmailVerificationRepository verificationRepository;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final AppProperties appProperties;

    public VerifyRegistrationEmailService(
            UserEmailVerificationRepository verificationRepository,
            UserRepository userRepository,
            JwtService jwtService,
            AppProperties appProperties
    ) {
        this.verificationRepository = verificationRepository;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.appProperties = appProperties;
    }

    @Transactional
    public VerifyRegistrationEmailResponse verify(VerifyRegistrationEmailRequest request) {
        UserEmailVerification verification = verificationRepository.findById(request.verificationId())
                .orElseThrow(() -> new VerificationNotFoundException(request.verificationId()));

        if (verification.isVerified()) {
            throw new VerificationAlreadyUsedException();
        }

        if (OffsetDateTime.now().isAfter(verification.getExpiresAt())) {
            throw new OtpExpiredException();
        }

        // In bypass mode the hash check is skipped entirely — any code is accepted.
        // This acts as a safety net for users who manually navigate to /verify-email
        // despite bypass being on (e.g. a stale browser tab from a prior non-bypass session).
        if (!appProperties.isBypassEmailFeature()) {
            // Reuse the static hasher from RegisterUserService to keep the hashing logic
            // in one place while avoiding a circular service dependency.
            String submittedHash = RegisterUserService.hashOtp(request.otpCode());
            if (!submittedHash.equals(verification.getOtpCode())) {
                throw new OtpInvalidException();
            }
        }

        // Mark the verification row consumed before promoting the user status.
        // If the user save fails, the consumed flag prevents the OTP from being reused
        // on a retry — the client can request a fresh code via resend.
        verification.setVerified(true);
        verificationRepository.save(verification);

        User user = userRepository.findById(verification.getUserId())
                .orElseThrow(() -> new VerificationNotFoundException(request.verificationId()));

        user.setVerificationStatus(UserVerificationStatus.VERIFIED);
        userRepository.save(user);

        String token = jwtService.generateToken(user.getUserId(), user.getEmail());
        return new VerifyRegistrationEmailResponse(token);
    }
}

