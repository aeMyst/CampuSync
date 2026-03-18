package com.campusync.backend.features.user.application;

import com.campusync.backend.infrastructure.media.SeaweedFsClient;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteUserAvatarService {

    private final UserRepository userRepository;
    private final SeaweedFsClient seaweedFsClient;

    public DeleteUserAvatarService(UserRepository userRepository, SeaweedFsClient seaweedFsClient) {
        this.userRepository = userRepository;
        this.seaweedFsClient = seaweedFsClient;
    }

    @Transactional
    public void delete(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        String avatarPath = user.getAvatarPath();
        if (avatarPath != null) {
            seaweedFsClient.delete(avatarPath);
        }

        user.setAvatarUrl(null);
        user.setAvatarPath(null);
        userRepository.save(user);
    }
}
