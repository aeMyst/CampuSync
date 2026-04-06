package com.campusync.backend.infrastructure.email;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

/** Sends transactional emails via Gmail SMTP. */
@Service
public class SmtpEmailService {

    private static final Logger log = LoggerFactory.getLogger(SmtpEmailService.class);

    private final JavaMailSender mailSender;
    private final String fromAddress;
    private final boolean enabled;

    public SmtpEmailService(
            JavaMailSender mailSender,
            @Value("${spring.mail.username:}") String username,
            @Value("${mail.from:${spring.mail.username:}}") String fromAddress
    ) {
        this.mailSender = mailSender;
        // Allow a dedicated "from" address; fall back to the SMTP username if not set.
        this.fromAddress = fromAddress != null && !fromAddress.isBlank() ? fromAddress : username;
        // If MAIL_USERNAME is absent (e.g. local dev), disable sending instead of crashing on startup.
        this.enabled = username != null && !username.isBlank();
        if (!this.enabled) {
            log.warn("MAIL_USERNAME is not configured — email sending is disabled");
        }
    }

    public void sendOtpEmail(String to, String otpCode, String universityName) {
        if (!enabled) {
            log.info("Email disabled — would have sent OTP to {}", to);
            return;
        }
        String html = """
                <p>Hello,</p>
                <p>Thank you for registering <strong>%s</strong> on CampuSync.</p>
                <p>Your email verification code is:</p>
                <h2 style="letter-spacing:0.2em;">%s</h2>
                <p>This code expires in <strong>15 minutes</strong>.</p>
                <p>If you did not request this, please ignore this email.</p>
                """.formatted(universityName, otpCode);

        send(to, "Your CampuSync Verification Code", html);
    }

    public void sendAccountCreatedEmail(String to, String generatedPassword, String universityName) {
        if (!enabled) {
            log.info("Email disabled — would have sent account credentials to {}", to);
            return;
        }
        String html = """
                <p>Hello,</p>
                <p>Your CampuSync account for <strong>%s</strong> has been created.</p>
                <p><strong>Email:</strong> %s</p>
                <p><strong>Temporary Password:</strong> %s</p>
                <p>Please log in and change your password as soon as possible.</p>
                <p>Your university request is currently <strong>pending admin review</strong>. \
                You will be notified once it is approved.</p>
                """.formatted(universityName, to, generatedPassword);

        send(to, "Your CampuSync Account Has Been Created", html);
    }

    public void sendUniversityApprovedEmail(String to, String universityName) {
        if (!enabled) {
            log.info("Email disabled — would have sent approval notification to {}", to);
            return;
        }
        String html = """
                <p>Hello,</p>
                <p>Great news! Your university registration for <strong>%s</strong> on CampuSync has been <strong>approved</strong>.</p>
                <p>You can now log in to your account and start setting up your university's Student Union.</p>
                <p>Thank you for being part of CampuSync.</p>
                """.formatted(universityName);

        send(to, "Your University Has Been Approved – CampuSync", html);
    }

    public void sendUniversityDeniedEmail(String to, String universityName, String denyReason) {
        if (!enabled) {
            log.info("Email disabled — would have sent denial notification to {}", to);
            return;
        }
        String html = """
                <p>Hello,</p>
                <p>We regret to inform you that your university registration request for <strong>%s</strong> on CampuSync has been <strong>denied</strong>.</p>
                <p><strong>Reason:</strong> %s</p>
                <p>If you believe this decision was made in error, please review the reason above and submit a new request with the necessary corrections.</p>
                <p>Thank you for your interest in CampuSync.</p>
                """.formatted(universityName, denyReason);

        send(to, "Your University Request Has Been Denied \u2013 CampuSync", html);
    }

    public void sendUserRegistrationOtpEmail(String to, String otpCode) {
        if (!enabled) {
            log.info("Email disabled — would have sent registration OTP to {}", to);
            return;
        }
        String html = """
                <p>Hello,</p>
                <p>Thank you for registering on CampuSync.</p>
                <p>Your email verification code is:</p>
                <h2 style="letter-spacing:0.2em;">%s</h2>
                <p>This code expires in <strong>15 minutes</strong>.</p>
                <p>If you did not create this account, please ignore this email.</p>
                """.formatted(otpCode);
        send(to, "Your CampuSync Registration Code", html);
    }

    public void sendPasswordResetEmail(String to, String resetUrl) {
        if (!enabled) {
            log.info("Email disabled — would have sent password reset link to {}", to);
            return;
        }
        // resetUrl already contains the raw token as a query param, built by
        // ForgotPasswordService. We embed it directly in the href — the token is
        // never logged or exposed in any other way.
        String html = """
                <p>Hello,</p>
                <p>We received a request to reset the password for your CampuSync account.</p>
                <p><a href="%s">Click here to reset your password</a></p>
                <p>This link expires in <strong>15 minutes</strong>.</p>
                <p>If you did not request a password reset, please ignore this email — your account is safe.</p>
                """.formatted(resetUrl);
        send(to, "Reset Your CampuSync Password", html);
    }

    private void send(String to, String subject, String html) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
            throw new RuntimeException("Email delivery failed", e);
        }
    }
}
