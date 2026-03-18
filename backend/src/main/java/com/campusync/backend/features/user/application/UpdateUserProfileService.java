package com.campusync.backend.features.user.application;

import com.campusync.backend.features.user.api.dto.UpdateProfileRequest;
import com.campusync.backend.features.user.api.dto.UpdateProfileResponse;
import com.campusync.backend.features.user.exceptions.InvalidEmailException;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateUserProfileService {

    private final UserRepository userRepository;

    public UpdateUserProfileService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional
    public UpdateProfileResponse update(String currentEmail, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(currentEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if (request.firstName() != null && !request.firstName().isBlank()) {
            user.setFirstName(request.firstName().trim());
        }
        if (request.lastName() != null) {
            user.setLastName(request.lastName().isBlank() ? null : request.lastName().trim());
        }
        if (request.email() != null && !request.email().isBlank()) {
            String newEmail = request.email().trim().toLowerCase();
            if (!newEmail.equals(user.getEmail()) && userRepository.existsByEmail(newEmail)) {
                throw new InvalidEmailException("Email is already registered");
            }
            user.setEmail(newEmail);
        }

        userRepository.save(user);

        return new UpdateProfileResponse(
                user.getUserId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole().name(),
                user.getAvatarUrl()
        );
    }
}
