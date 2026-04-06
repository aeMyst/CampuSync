package com.campusync.backend.features.university.application;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.university.api.dto.InitiateUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.InitiateUniversityResponseDto;
import com.campusync.backend.features.university.exceptions.DuplicateUniversityDomainException;
import com.campusync.backend.features.university.exceptions.OtpCooldownException;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.university.persistence.UniversityVerification;
import com.campusync.backend.features.university.persistence.UniversityVerificationRepository;
import com.campusync.backend.infrastructure.email.SmtpEmailService;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InitiateUniversityVerificationService {

    private static final int OTP_COOLDOWN_SECONDS = 60;
    private static final int OTP_EXPIRY_MINUTES = 15;

    private final UniversityRepository universityRepository;
    private final UniversityVerificationRepository verificationRepository;
    private final SmtpEmailService emailService;
    private final SecureRandom secureRandom = new SecureRandom();

    public InitiateUniversityVerificationService(
            UniversityRepository universityRepository,
            UniversityVerificationRepository verificationRepository,
            SmtpEmailService emailService
    ) {
        this.universityRepository = universityRepository;
        this.verificationRepository = verificationRepository;
        this.emailService = emailService;
    }

    @Transactional
    public InitiateUniversityResponseDto initiate(InitiateUniversityRequestDto request) {
        String email = request.universityEmail().trim().toLowerCase();
        String domain = extractDomain(email);
        String universityName = request.universityName().trim();

        // Block if an approved university already exists with this domain
        if (universityRepository.existsByEmailDomainAndApprovalStatus(domain, ApprovalStatus.APPROVED)) {
            throw new DuplicateUniversityDomainException(domain);
        }

        // Enforce 60-second cooldown per email address
        verificationRepository.findTopByUniversityEmailOrderByCreatedAtDesc(email)
                .ifPresent(last -> {
                    long secondsSince = java.time.Duration.between(last.getCreatedAt(), OffsetDateTime.now()).getSeconds();
                    if (secondsSince < OTP_COOLDOWN_SECONDS) {
                        throw new OtpCooldownException();
                    }
                });

        // Invalidate all prior unverified verifications for this email
        List<UniversityVerification> old = verificationRepository.findAllByUniversityEmailAndVerifiedFalse(email);
        verificationRepository.deleteAll(old);

        // Generate and hash OTP
        String plainOtp = generateOtp();
        String hashedOtp = hashOtp(plainOtp);
        OffsetDateTime now = OffsetDateTime.now();

        UniversityVerification verification = new UniversityVerification(
                UUID.randomUUID(),
                universityName,
                email,
                domain,
                hashedOtp,
                now.plusMinutes(OTP_EXPIRY_MINUTES),
                false,
                now,
                request.color()
        );
        UniversityVerification saved = verificationRepository.save(verification);

        emailService.sendOtpEmail(email, plainOtp, universityName);

        return new InitiateUniversityResponseDto(saved.getId());
    }

    private String generateOtp() {
        int code = 100_000 + secureRandom.nextInt(900_000);
        return String.valueOf(code);
    }

    static String hashOtp(String otp) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(otp.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }

    private static String extractDomain(String email) {
        int atIdx = email.indexOf('@');
        if (atIdx < 0 || atIdx == email.length() - 1) {
            throw new IllegalArgumentException("Invalid email address: " + email);
        }
        return email.substring(atIdx + 1);
    }
}
