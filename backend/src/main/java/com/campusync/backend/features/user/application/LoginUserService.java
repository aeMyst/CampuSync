package com.campusync.backend.features.user.application;

import com.campusync.backend.features.user.api.dto.LoginUserRequest;
import com.campusync.backend.features.user.api.dto.LoginUserResponse;
import com.campusync.backend.features.user.exceptions.InvalidCredentialsException;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import com.campusync.backend.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class LoginUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public LoginUserService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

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

        String token = jwtService.generateToken(user.getUserId(), user.getEmail());
        return new LoginUserResponse(token);
    }
}
