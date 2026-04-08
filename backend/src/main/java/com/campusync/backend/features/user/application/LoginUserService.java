package com.campusync.backend.features.user.application;

import com.campusync.backend.common.enums.UserVerificationStatus;
import com.campusync.backend.config.AppProperties;
import com.campusync.backend.features.user.api.dto.LoginUserRequest;
import com.campusync.backend.features.user.api.dto.LoginUserResponse;
import com.campusync.backend.features.user.exceptions.EmailNotVerifiedException;
import com.campusync.backend.features.user.exceptions.InvalidCredentialsException;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserEmailVerification;
import com.campusync.backend.features.user.persistence.UserEmailVerificationRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.infrastructure.email.SmtpEmailService;
import com.campusync.backend.security.JwtService;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoginUserService {

    private static final int OTP_COOLDOWN_SECONDS = 60;
    private static final int OTP_EXPIRY_MINUTES = 15;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UserEmailVerificationRepository verificationRepository;
    private final SmtpEmailService emailService;
    private final AppProperties appProperties;
    private final SecureRandom secureRandom = new SecureRandom();

    public LoginUserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            UserEmailVerificationRepository verificationRepository,
            SmtpEmailService emailService,
            AppProperties appProperties
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.verificationRepository = verificationRepository;
        this.emailService = emailService;
        this.appProperties = appProperties;
    }

    @Transactional
    public LoginUserResponse login(LoginUserRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        // Intentionally throw the same exception for unknown email and wrong password
        // to avoid leaking which credential is incorrect.
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(InvalidCredentialsException::new);

        boolean isPasswordValid = passwordEncoder.matches(request.password(), user.getPassword());
        if (!isPasswordValid) {
            throw new InvalidCredentialsException();
        }

        // In bypass mode we let UNVERIFIED users log in without completing the OTP flow.
        // This is intentional: a dev seeded directly into the DB may not have a verification
        // row at all, and blocking them here would make the app unusable without email.
        if (!appProperties.isBypassEmailFeature()
                && user.getVerificationStatus() == UserVerificationStatus.UNVERIFIED) {
            UUID verificationId = ensureActiveVerification(user);
            throw new EmailNotVerifiedException(verificationId);
        }

        String token = jwtService.generateToken(user.getUserId(), user.getEmail());
        return new LoginUserResponse(token);
    }

    private UUID ensureActiveVerification(User user) {
        Optional<UserEmailVerification> latest =
                verificationRepository.findTopByUserIdOrderByCreatedAtDesc(user.getUserId());

        // If a fresh, unconsumed OTP is still within its cooldown window, hand its ID back
        // to the caller so the client can resume the existing verify-email session without
        // creating a new code or invalidating the URL the user may have already opened.
        if (latest.isPresent() && !latest.get().isVerified()) {
            long secondsSince = Duration.between(latest.get().getCreatedAt(), OffsetDateTime.now()).getSeconds();
            if (secondsSince < OTP_COOLDOWN_SECONDS) {
                return latest.get().getId();
            }
        }

        // Cooldown expired (or no prior verification exists) — delete stale rows to prevent
        // accumulation, then issue a fresh OTP and send a new email.
        List<UserEmailVerification> old = verificationRepository.findAllByUserIdAndVerifiedFalse(user.getUserId());
        verificationRepository.deleteAll(old);

        String plainOtp = generateOtp();
        OffsetDateTime now = OffsetDateTime.now();
        UserEmailVerification verification = new UserEmailVerification(
                UUID.randomUUID(),
                user.getUserId(),
                user.getEmail(),
                RegisterUserService.hashOtp(plainOtp),
                now.plusMinutes(OTP_EXPIRY_MINUTES),
                false,
                now
        );
        UserEmailVerification saved = verificationRepository.save(verification);
        emailService.sendUserRegistrationOtpEmail(user.getEmail(), plainOtp);
        return saved.getId();
    }

    private String generateOtp() {
        int code = 100_000 + secureRandom.nextInt(900_000);
        return String.valueOf(code);
    }
}

