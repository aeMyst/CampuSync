package com.campusync.backend.features.university.application;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.common.enums.UserVerificationStatus;
import com.campusync.backend.config.AppProperties;
import com.campusync.backend.features.activity.application.ActivityLogService;
import com.campusync.backend.features.activity.persistence.ActivityType;
import com.campusync.backend.features.calendar.persistence.Calendar;
import com.campusync.backend.features.calendar.persistence.CalendarRepository;
import com.campusync.backend.features.university.api.dto.CreateUniversityResponseDto;
import com.campusync.backend.features.university.exceptions.OtpExpiredException;
import com.campusync.backend.features.university.exceptions.OtpInvalidException;
import com.campusync.backend.features.university.exceptions.VerificationAlreadyUsedException;
import com.campusync.backend.features.university.exceptions.VerificationNotFoundException;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.university.persistence.UniversityVerification;
import com.campusync.backend.features.university.persistence.UniversityVerificationRepository;
import com.campusync.backend.features.user.exceptions.EmailAlreadyRegisteredException;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.features.user.persistence.UserRole;
import com.campusync.backend.infrastructure.email.SmtpEmailService;
import com.github.f4b6a3.uuid.UuidCreator;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VerifyUniversityEmailService {

    private static final String ALPHANUMERIC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    private static final int PASSWORD_LENGTH = 16;

    private final UniversityVerificationRepository verificationRepository;
    private final UserRepository userRepository;
    private final UniversityRepository universityRepository;
    private final CalendarRepository calendarRepository;
    private final PasswordEncoder passwordEncoder;
    private final SmtpEmailService emailService;
    private final ActivityLogService activityLogService;
    private final AppProperties appProperties;
    private final SecureRandom secureRandom = new SecureRandom();

    public VerifyUniversityEmailService(
            UniversityVerificationRepository verificationRepository,
            UserRepository userRepository,
            UniversityRepository universityRepository,
            CalendarRepository calendarRepository,
            PasswordEncoder passwordEncoder,
            SmtpEmailService emailService,
            ActivityLogService activityLogService,
            AppProperties appProperties
    ) {
        this.verificationRepository = verificationRepository;
        this.userRepository = userRepository;
        this.universityRepository = universityRepository;
        this.calendarRepository = calendarRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.activityLogService = activityLogService;
        this.appProperties = appProperties;
    }

    @Transactional
    public CreateUniversityResponseDto verify(UUID verificationId, String submittedOtp) {
        UniversityVerification verification = verificationRepository.findById(verificationId)
                .orElseThrow(() -> new VerificationNotFoundException(verificationId));

        if (verification.isVerified()) {
            throw new VerificationAlreadyUsedException();
        }

        if (OffsetDateTime.now().isAfter(verification.getExpiresAt())) {
            throw new OtpExpiredException();
        }

        // In bypass mode any OTP value is accepted so the 3-step university wizard can be
        // completed without a real email address. The wizard UI is preserved — only the
        // hash comparison that would otherwise gate step 2 is skipped.
        if (!appProperties.isBypassEmailFeature()) {
            String submittedHash = InitiateUniversityVerificationService.hashOtp(submittedOtp);
            if (!submittedHash.equals(verification.getOtpCode())) {
                throw new OtpInvalidException();
            }
        }

        String email = verification.getUniversityEmail();
        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyRegisteredException();
        }

        // Mark verification consumed before side-effects
        verification.setVerified(true);
        verificationRepository.save(verification);

        // Create new CampuSync user
        String plainPassword = generatePassword();
        String firstName = extractFirstName(email);
        UUID userId = UuidCreator.getTimeOrderedEpoch();

        User newUser = new User(
                userId,
                firstName,
                null,
                passwordEncoder.encode(plainPassword),
                email,
                UserRole.USER
        );
        // The university OTP flow already verified ownership of this email address,
        // so the account is immediately VERIFIED — no registration OTP needed.
        newUser.setVerificationStatus(UserVerificationStatus.VERIFIED);
        userRepository.save(newUser);

        // Auto-create personal calendar
        Calendar calendar = new Calendar(UuidCreator.getTimeOrderedEpoch(), userId);
        calendarRepository.save(calendar);

        // Send credentials email
        emailService.sendAccountCreatedEmail(email, plainPassword, verification.getUniversityName());

        // Create university record
        University university = new University(
                UuidCreator.getTimeOrderedEpoch(),
                verification.getUniversityName(),
                ApprovalStatus.PENDING,
                null,
                null,
                verification.getEmailDomain(),
                userId,
                verification.getColor(),
                OffsetDateTime.now()
        );
        University savedUniversity = universityRepository.save(university);

        activityLogService.log(
                ActivityType.UNIVERSITY_REQUESTED,
                userId,
                firstName,
                savedUniversity.getId(),
                savedUniversity.getUniversityName(),
                savedUniversity.getId(),
                savedUniversity.getUniversityName()
        );

        return new CreateUniversityResponseDto(
                savedUniversity.getId(),
                savedUniversity.getUniversityName(),
                savedUniversity.getEmailDomain(),
                savedUniversity.getApprovalStatus(),
                savedUniversity.getRequestedUserId()
        );
    }

    private String generatePassword() {
        StringBuilder sb = new StringBuilder(PASSWORD_LENGTH);
        for (int i = 0; i < PASSWORD_LENGTH; i++) {
            sb.append(ALPHANUMERIC.charAt(secureRandom.nextInt(ALPHANUMERIC.length())));
        }
        return sb.toString();
    }

    private static String extractFirstName(String email) {
        String prefix = email.split("@")[0];
        String name = prefix.replaceAll("[._\\-+]", " ").trim();
        if (name.isEmpty()) {
            return "User";
        }
        return Character.toUpperCase(name.charAt(0)) + name.substring(1);
    }
}
