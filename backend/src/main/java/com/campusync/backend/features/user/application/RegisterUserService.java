package com.campusync.backend.features.user.application;

import com.campusync.backend.common.enums.UserVerificationStatus;
import com.campusync.backend.config.AppProperties;
import com.campusync.backend.features.calendar.persistence.Calendar;
import com.campusync.backend.features.calendar.persistence.CalendarRepository;
import com.campusync.backend.features.user.api.dto.RegisterUserRequest;
import com.campusync.backend.features.user.api.dto.RegisterUserResponse;
import com.campusync.backend.features.user.exceptions.EmailAlreadyRegisteredException;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserEmailVerification;
import com.campusync.backend.features.user.persistence.UserEmailVerificationRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import com.campusync.backend.infrastructure.email.SmtpEmailService;
import com.campusync.backend.security.JwtService;
import com.github.f4b6a3.uuid.UuidCreator;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.HexFormat;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RegisterUserService {

    private static final int OTP_EXPIRY_MINUTES = 15;

    private final UserRepository userRepository;
    private final CalendarRepository calendarRepository;
    private final UserEmailVerificationRepository verificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final SmtpEmailService emailService;
    private final JwtService jwtService;
    private final AppProperties appProperties;
    private final SecureRandom secureRandom = new SecureRandom();

    public RegisterUserService(
            UserRepository userRepository,
            CalendarRepository calendarRepository,
            UserEmailVerificationRepository verificationRepository,
            PasswordEncoder passwordEncoder,
            SmtpEmailService emailService,
            JwtService jwtService,
            AppProperties appProperties
    ) {
        this.userRepository = userRepository;
        this.calendarRepository = calendarRepository;
        this.verificationRepository = verificationRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.jwtService = jwtService;
        this.appProperties = appProperties;
    }

    @Transactional
    public RegisterUserResponse register(RegisterUserRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        String normalizedLastName = request.lastName() == null || request.lastName().trim().isEmpty()
                ? null
                : request.lastName().trim();
        UUID userId = UuidCreator.getTimeOrderedEpoch();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new EmailAlreadyRegisteredException();
        }

        String encodedPassword = passwordEncoder.encode(request.password());

        User user = new User(
                userId,
                request.firstName().trim(),
                normalizedLastName,
                encodedPassword,
                normalizedEmail,
                UserRole.USER
        );

        if (appProperties.isBypassEmailFeature()) {
            // Bypass mode: mark the user as VERIFIED immediately, skip OTP creation
            // and email sending, then issue a JWT so the client is logged in at once.
            user.setVerificationStatus(UserVerificationStatus.VERIFIED);
            userRepository.save(user);

            Calendar calendar = new Calendar(UuidCreator.getTimeOrderedEpoch(), userId);
            calendarRepository.save(calendar);

            String token = jwtService.generateToken(userId, normalizedEmail);
            return new RegisterUserResponse(null, token);
        }

        // The Java field default is UNVERIFIED, but we set it explicitly here for clarity
        // and to guard against any future change to that default.
        user.setVerificationStatus(UserVerificationStatus.UNVERIFIED);
        userRepository.save(user);

        // Every user gets a personal calendar created automatically on registration
        Calendar calendar = new Calendar(UuidCreator.getTimeOrderedEpoch(), userId);
        calendarRepository.save(calendar);

        // Generate OTP, hash it, and persist the verification record
        String plainOtp = generateOtp();
        OffsetDateTime now = OffsetDateTime.now();
        UserEmailVerification verification = new UserEmailVerification(
                UUID.randomUUID(),
                userId,
                normalizedEmail,
                hashOtp(plainOtp),
                now.plusMinutes(OTP_EXPIRY_MINUTES),
                false,
                now
        );
        UserEmailVerification saved = verificationRepository.save(verification);

        emailService.sendUserRegistrationOtpEmail(normalizedEmail, plainOtp);

        return new RegisterUserResponse(saved.getId(), null);
    }

    private String generateOtp() {
        int code = 100_000 + secureRandom.nextInt(900_000);
        return String.valueOf(code);
    }

    // Package-private static so VerifyRegistrationEmailService and LoginUserService can hash
    // submitted codes for comparison without taking a dependency on RegisterUserService itself.
    static String hashOtp(String otp) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(otp.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}

