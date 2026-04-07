package com.campusync.backend.features.university.application;

import com.campusync.backend.features.university.api.dto.MyUniversityRequestDto;
import com.campusync.backend.features.university.exceptions.UniversityNotFoundException;
import com.campusync.backend.features.university.persistence.University;
import com.campusync.backend.features.university.persistence.UniversityRepository;
import com.campusync.backend.features.user.persistence.User;
import com.campusync.backend.features.user.persistence.UserRepository;
import java.util.Optional;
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

        // Primary lookup: find the university this user originally registered.
        Optional<University> universityOpt = universityRepository.findByRequestedUserId(userId);

        // Fallback: regular students who didn't submit the university request are
        // identified by their email domain (e.g. "cs.ucalgary.ca").
        if (universityOpt.isEmpty()) {
            String email = requester.getEmail();
            int atIdx = email.indexOf('@');
            if (atIdx >= 0) {
                String domain = email.substring(atIdx + 1).toLowerCase();
                universityOpt = universityRepository.findByEmailDomain(domain);
            }
        }

        University university = universityOpt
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
