package com.campusync.backend.features.university.application;

import com.campusync.backend.features.university.api.dto.MyUniversityRequestDto;
import com.campusync.backend.features.university.exceptions.UniversityNotFoundException;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GetMyUniversityRequestService {

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;

    public GetMyUniversityRequestService(
            UniversityRepository universityRepository,
            UserRepository userRepository
    ) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public MyUniversityRequestDto getMyRequest(String requesterEmail) {
        // The principal name from JWT is the email address, not the UUID.
        // We resolve the UUID here so the repository query stays UUID-based.
        User requester = userRepository.findByEmail(requesterEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + requesterEmail));

        UUID userId = requester.getUserId();
        University university = universityRepository.findByRequestedUserId(userId)
                .orElseThrow(() -> new UniversityNotFoundException(userId));

        return new MyUniversityRequestDto(
                university.getId(),
                university.getUniversityName(),
                university.getApprovalStatus(),
                university.getDenyReason(),
                university.getColor()
        );
    }
}
