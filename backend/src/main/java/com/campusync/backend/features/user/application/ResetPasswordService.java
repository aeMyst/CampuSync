package com.campusync.backend.features.user.application;

import com.campusync.backend.features.user.api.dto.ResetPasswordRequest;
import com.campusync.backend.features.user.api.dto.ResetPasswordResponse;
import com.campusync.backend.features.user.exceptions.InvalidPasswordResetTokenException;
import com.campusync.backend.features.user.persistence.PasswordResetToken;
import com.campusync.backend.features.user.persistence.PasswordResetTokenRepository;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.time.Instant;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles the second step of the forgot-password flow: validating the token
 * from the emailed link and applying the new password.
 */
@Service
public class ResetPasswordService {

    private final PasswordResetTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public ResetPasswordService(
            PasswordResetTokenRepository tokenRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Validates the raw token, marks it consumed, and updates the user's password.
     *
     * <p>The token is marked {@code used = true} before the password update so that
     * any retry of this method (e.g. a duplicate network request) will find no
     * valid token and fail fast rather than overwriting the password a second time.
     *
     * @throws InvalidPasswordResetTokenException if the token is unknown, already
     *         used, or past its expiry — mapped to 400 by the controller handler.
     */
    @Transactional
    public ResetPasswordResponse resetPassword(ResetPasswordRequest request) {
        // Hash the submitted raw token so we can compare against the stored digest.
        String tokenHash = ForgotPasswordService.hashToken(request.token());

        PasswordResetToken token = tokenRepository
                .findByTokenHashAndUsedFalseAndExpiresAtAfter(tokenHash, Instant.now())
                .orElseThrow(InvalidPasswordResetTokenException::new);

        // Consume the token before touching the password — prevents double-use
        // even if the caller retries the request.
        token.setUsed(true);
        tokenRepository.save(token);

        var user = userRepository.findById(token.getUserId())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        return new ResetPasswordResponse("Password has been reset successfully.");
    }
}
