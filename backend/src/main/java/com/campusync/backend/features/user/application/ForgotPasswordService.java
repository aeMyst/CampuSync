package com.campusync.backend.features.user.application;

import com.campusync.backend.features.user.api.dto.ForgotPasswordRequest;
import com.campusync.backend.features.user.api.dto.ForgotPasswordResponse;
import com.campusync.backend.features.user.persistence.PasswordResetToken;
import com.campusync.backend.features.user.persistence.PasswordResetTokenRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.infrastructure.email.SmtpEmailService;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles the first step of the forgot-password flow: generating a reset token
 * and delivering it to the user's inbox.
 *
 * <p>The raw token (a UUID string) is emailed to the user and never persisted.
 * Only its SHA-256 hex digest is stored, so a database dump cannot be used to
 * craft valid reset links.
 */
@Service
public class ForgotPasswordService {

    private static final int TOKEN_EXPIRY_MINUTES = 15;

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final SmtpEmailService emailService;
    // Injected from app.frontend-url so the reset link domain is environment-aware
    // (localhost in dev, the real domain in production).
    private final String frontendUrl;

    public ForgotPasswordService(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            SmtpEmailService emailService,
            @Value("${app.frontend-url}") String frontendUrl
    ) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.emailService = emailService;
        this.frontendUrl = frontendUrl;
    }

    /**
     * Initiates a password reset for the given email address.
     *
     * <p>The response message is intentionally identical whether or not the email
     * exists in the database. Returning a different message for unknown emails
     * would let an attacker enumerate registered accounts.
     */
    @Transactional
    public ForgotPasswordResponse requestReset(ForgotPasswordRequest request) {
        String email = request.email().trim().toLowerCase();

        // Always return the same success message to prevent user enumeration
        var user = userRepository.findByEmail(email);
        if (user.isEmpty()) {
            return new ForgotPasswordResponse("If an account exists for that email, a reset link has been sent.");
        }

        UUID userId = user.get().getUserId();

        // Purge outstanding tokens before issuing a new one. A user who requests
        // two resets in quick succession should only ever have one valid link.
        tokenRepository.deleteAllByUserId(userId);

        // UUID.randomUUID() gives 122 bits of secure randomness — well above the
        // 128-bit OWASP recommendation for password reset tokens.
        String rawToken = UUID.randomUUID().toString();
        String tokenHash = hashToken(rawToken);
        Instant now = Instant.now();

        PasswordResetToken token = new PasswordResetToken(
                UUID.randomUUID(),
                userId,
                tokenHash,
                now.plus(TOKEN_EXPIRY_MINUTES, ChronoUnit.MINUTES),
                false,
                now
        );
        tokenRepository.save(token);

        String resetUrl = frontendUrl + "/reset-password?token=" + rawToken;
        emailService.sendPasswordResetEmail(email, resetUrl);

        return new ForgotPasswordResponse("If an account exists for that email, a reset link has been sent.");
    }

    /**
     * Produces the SHA-256 hex digest used to store and look up tokens.
     * Package-private so {@link ResetPasswordService} can hash the incoming
     * raw token for comparison without duplicating the hashing logic.
     */
    static String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
