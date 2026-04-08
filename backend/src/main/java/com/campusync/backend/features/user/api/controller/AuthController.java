package com.campusync.backend.features.user.api.controller;

import com.campusync.backend.features.user.api.dto.ForgotPasswordRequest;
import com.campusync.backend.features.user.api.dto.ForgotPasswordResponse;
import com.campusync.backend.features.user.api.dto.LoginUserRequest;
import com.campusync.backend.features.user.api.dto.LoginUserResponse;
import com.campusync.backend.features.user.api.dto.RegisterUserRequest;
import com.campusync.backend.features.user.api.dto.RegisterUserResponse;
import com.campusync.backend.features.user.api.dto.ResendRegistrationOtpRequest;
import com.campusync.backend.features.user.api.dto.ResendRegistrationOtpResponse;
import com.campusync.backend.features.user.api.dto.ResetPasswordRequest;
import com.campusync.backend.features.user.api.dto.ResetPasswordResponse;
import com.campusync.backend.features.user.api.dto.VerifyRegistrationEmailRequest;
import com.campusync.backend.features.user.api.dto.VerifyRegistrationEmailResponse;
import com.campusync.backend.features.user.application.ForgotPasswordService;
import com.campusync.backend.features.user.application.LoginUserService;
import com.campusync.backend.features.user.application.RegisterUserService;
import com.campusync.backend.features.user.application.ResendRegistrationOtpService;
import com.campusync.backend.features.user.application.ResetPasswordService;
import com.campusync.backend.features.user.application.VerifyRegistrationEmailService;
import com.campusync.backend.features.user.exceptions.EmailAlreadyRegisteredException;
import com.campusync.backend.features.user.exceptions.InvalidCredentialsException;
import com.campusync.backend.features.user.exceptions.InvalidPasswordResetTokenException;
import io.swagger.v3.oas.annotations.Operation;

import jakarta.validation.Valid;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Handles user registration and login.
 * Exception handlers are kept local to this controller since auth errors are specific to these endpoints.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final RegisterUserService registerUserService;
    private final LoginUserService loginUserService;
    private final VerifyRegistrationEmailService verifyRegistrationEmailService;
    private final ResendRegistrationOtpService resendRegistrationOtpService;
    private final ForgotPasswordService forgotPasswordService;
    private final ResetPasswordService resetPasswordService;

    public AuthController(
            RegisterUserService registerUserService,
            LoginUserService loginUserService,
            VerifyRegistrationEmailService verifyRegistrationEmailService,
            ResendRegistrationOtpService resendRegistrationOtpService,
            ForgotPasswordService forgotPasswordService,
            ResetPasswordService resetPasswordService
    ) {
        this.registerUserService = registerUserService;
        this.loginUserService = loginUserService;
        this.verifyRegistrationEmailService = verifyRegistrationEmailService;
        this.resendRegistrationOtpService = resendRegistrationOtpService;
        this.forgotPasswordService = forgotPasswordService;
        this.resetPasswordService = resetPasswordService;
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new user — in normal mode returns verificationId; in bypass mode returns a JWT token", security = {})
    public ResponseEntity<RegisterUserResponse> register(@Valid @RequestBody RegisterUserRequest request) {
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(registerUserService.register(request));
    }

    @PostMapping("/verify-email")
    @Operation(summary = "Verify registration OTP and receive a JWT", security = {})
    public ResponseEntity<VerifyRegistrationEmailResponse> verifyEmail(
            @Valid @RequestBody VerifyRegistrationEmailRequest request
    ) {
        return ResponseEntity.ok(verifyRegistrationEmailService.verify(request));
    }

    @PostMapping("/resend-otp")
    @Operation(summary = "Resend registration OTP (60-second cooldown)", security = {})
    public ResponseEntity<ResendRegistrationOtpResponse> resendOtp(
            @Valid @RequestBody ResendRegistrationOtpRequest request
    ) {
        return ResponseEntity.ok(resendRegistrationOtpService.resend(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Login user and return JWT", security = {})
    public ResponseEntity<LoginUserResponse> login(@Valid @RequestBody LoginUserRequest request) {
        LoginUserResponse response = loginUserService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request a password reset link sent to the given email", security = {})
    public ResponseEntity<ForgotPasswordResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        // Always returns 200 regardless of whether the email is registered — the
        // service handles the no-user case silently to prevent enumeration.
        return ResponseEntity.ok(forgotPasswordService.requestReset(request));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using the token from the emailed link", security = {})
    public ResponseEntity<ResetPasswordResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        return ResponseEntity.ok(resetPasswordService.resetPassword(request));
    }

    @ExceptionHandler(EmailAlreadyRegisteredException.class)
    public ResponseEntity<Map<String, String>> handleEmailAlreadyRegistered(EmailAlreadyRegisteredException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("message", exception.getMessage()));
    }

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<Map<String, String>> handleInvalidCredentials(InvalidCredentialsException exception) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", exception.getMessage()));
    }

    @ExceptionHandler(InvalidPasswordResetTokenException.class)
    public ResponseEntity<Map<String, String>> handleInvalidPasswordResetToken(InvalidPasswordResetTokenException exception) {
        // 400 rather than 404 — we don't want to confirm whether a token ever existed.
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("message", exception.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationErrors(MethodArgumentNotValidException exception) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError fieldError : exception.getBindingResult().getFieldErrors()) {
            fieldErrors.put(fieldError.getField(), fieldError.getDefaultMessage());
        }

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of(
                        "message", "Validation failed",
                        "errors", fieldErrors
                ));
    }
}
