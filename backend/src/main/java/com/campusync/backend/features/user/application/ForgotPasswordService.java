package com.campusync.backend.features.user.application;

import com.campusync.backend.config.AppProperties;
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
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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

    private static final Logger log = LoggerFactory.getLogger(ForgotPasswordService.class);
    private static final int TOKEN_EXPIRY_MINUTES = 15;

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final SmtpEmailService emailService;
    // Injected from app.frontend-url so the reset link domain is environment-aware
    // (localhost in dev, the real domain in production).
    private final String frontendUrl;
    private final AppProperties appProperties;

    public ForgotPasswordService(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            SmtpEmailService emailService,
            @Value("${app.frontend-url}") String frontendUrl,
            AppProperties appProperties
    ) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.emailService = emailService;
        this.frontendUrl = frontendUrl;
        this.appProperties = appProperties;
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
            return new ForgotPasswordResponse("If an account exists for that email, a reset link has been sent.", null);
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

        if (appProperties.isBypassEmailFeature()) {
            // Surface the reset URL in the API response so the developer can action it
            // without needing a real inbox. The INFO log provides a second channel (stdout)
            // in case the client-side display isn't visible (e.g. API testing via curl).
            log.info("BYPASS_EMAIL_FEATURE: password reset URL for {} — {}", email, resetUrl);
            return new ForgotPasswordResponse("If an account exists for that email, a reset link has been sent.", resetUrl);
        }

        // resetUrl is kept null in the response to ensure the reset link is never leaked
        // through the API in production — the user receives it exclusively via email.
        return new ForgotPasswordResponse("If an account exists for that email, a reset link has been sent.", null);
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
