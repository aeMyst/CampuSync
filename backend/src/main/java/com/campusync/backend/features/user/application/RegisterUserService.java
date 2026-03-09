package com.campusync.backend.features.user.application;

import com.campusync.backend.features.calendar.persistence.Calendar;
import com.campusync.backend.features.calendar.persistence.CalendarRepository;
import com.campusync.backend.features.user.api.dto.RegisterUserRequest;
import com.campusync.backend.features.user.api.dto.RegisterUserResponse;
import com.campusync.backend.features.user.exceptions.EmailAlreadyRegisteredException;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.security.JwtService;
import com.campusync.backend.features.user.persistence.UserRole;
import com.github.f4b6a3.uuid.UuidCreator;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RegisterUserService {

    private final UserRepository userRepository;
    private final CalendarRepository calendarRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public RegisterUserService(
            UserRepository userRepository,
            CalendarRepository calendarRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.calendarRepository = calendarRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public RegisterUserResponse register(RegisterUserRequest request) {
        // Normalise inputs: email to lowercase, lastName converted to null if blank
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

        User savedUser = userRepository.save(user);
        String token = jwtService.generateToken(savedUser.getUserId(), savedUser.getEmail());

        // Every user gets a personal calendar created automatically on registration
        Calendar calendar = new Calendar(
                UuidCreator.getTimeOrderedEpoch(),
                savedUser.getUserId()
        );
        calendarRepository.save(calendar);

        return new RegisterUserResponse(token);
    }
}