package com.campusync.backend.features.post.application;

import com.campusync.backend.common.exceptions.InsufficientPermissionsException;
import com.campusync.backend.features.calendar.persistence.Calendar;
import com.campusync.backend.features.calendar.persistence.CalendarEvent;
import com.campusync.backend.features.calendar.persistence.CalendarEventRepository;
import com.campusync.backend.features.calendar.persistence.CalendarRepository;
import com.campusync.backend.features.club.persistence.ClubMembership;
import com.campusync.backend.features.club.persistence.ClubMembershipRepository;
import com.campusync.backend.features.club.persistence.ClubMembershipRole;
import com.campusync.backend.features.post.api.dto.RsvpCountResponseDto;
import com.campusync.backend.features.post.api.dto.UserRsvpsResponseDto;
import com.campusync.backend.features.post.exceptions.PostNotFoundException;
import com.campusync.backend.features.post.persistence.Post;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.post.persistence.PostRsvp;
import com.campusync.backend.features.post.persistence.PostRsvpRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PostRsvpService {

    private static final String RSVP_SOURCE_TYPE = "RSVP";

    private final PostRepository postRepository;
    private final PostRsvpRepository postRsvpRepository;
    private final ClubMembershipRepository clubMembershipRepository;
    private final CalendarRepository calendarRepository;
    private final CalendarEventRepository calendarEventRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public PostRsvpService(
            PostRepository postRepository,
            PostRsvpRepository postRsvpRepository,
            ClubMembershipRepository clubMembershipRepository,
            CalendarRepository calendarRepository,
            CalendarEventRepository calendarEventRepository
    ) {
        this.postRepository = postRepository;
        this.postRsvpRepository = postRsvpRepository;
        this.clubMembershipRepository = clubMembershipRepository;
        this.calendarRepository = calendarRepository;
        this.calendarEventRepository = calendarEventRepository;
    }

    @Transactional
    public void rsvp(UUID userId, UUID postId) {
        Post post = postRepository.findById(postId).orElseThrow(() -> new PostNotFoundException(postId));

        if (post.getOwnerType() != PostOwnerType.CLUB) {
            throw new IllegalArgumentException("RSVP is only supported for club posts");
        }

        ensureNotExecOrPresidentOfClub(userId, post.getOwnerId());

        long currentCount = postRsvpRepository.countByPostId(postId);
        Integer maxAttendees = post.getMaxAttendees();
        if (maxAttendees != null && currentCount >= maxAttendees) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Event is at capacity");
        }

        if (postRsvpRepository.existsByPostIdAndUserId(postId, userId)) {
            return;
        }

        postRsvpRepository.save(new PostRsvp(UUID.randomUUID(), postId, userId, java.time.LocalDateTime.now()));

        Calendar calendar = calendarRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Calendar not found"));

        if (post.getEventStartAt() == null) {
            throw new IllegalArgumentException("Post does not have an event start time");
        }

        OffsetDateTime startAt = post.getEventStartAt().atZone(ZoneId.systemDefault()).toOffsetDateTime();
        OffsetDateTime endAt = post.getEventEndAt() != null
                ? post.getEventEndAt().atZone(ZoneId.systemDefault()).toOffsetDateTime()
                : startAt.plusHours(1);

        CalendarEvent event = new CalendarEvent(
                UUID.randomUUID(),
                calendar,
                post.getTitle(),
                post.getLocation(),
                post.getContent(),
                null,
                RSVP_SOURCE_TYPE,
                false,
                null,
                null,
                startAt,
                endAt
        );
        event.setPostId(postId);
        calendarEventRepository.save(event);
    }

    @Transactional
    public void unrsvp(UUID userId, UUID postId) {
        postRsvpRepository.deleteByPostIdAndUserId(postId, userId);

        entityManager.createQuery(
                        """
                        DELETE FROM CalendarEvent ce
                        WHERE ce.postId = :postId
                          AND ce.calendar.userId = :userId
                        """
                )
                .setParameter("postId", postId)
                .setParameter("userId", userId)
                .executeUpdate();
    }

    @Transactional(readOnly = true)
    public RsvpCountResponseDto getRsvpCount(UUID postId) {
        return new RsvpCountResponseDto(postRsvpRepository.countByPostId(postId));
    }

    @Transactional(readOnly = true)
    public UserRsvpsResponseDto getUserRsvpedPostIds(UUID userId) {
        @SuppressWarnings("unchecked")
        List<UUID> postIds = entityManager.createQuery(
                        "SELECT pr.postId FROM PostRsvp pr WHERE pr.userId = :userId"
                )
                .setParameter("userId", userId)
                .getResultList();

        List<String> asStrings = postIds.stream().map(UUID::toString).toList();
        return new UserRsvpsResponseDto(asStrings);
    }

    @Transactional(readOnly = true)
    public List<PostRsvpRepository.RsvpAttendeeDto> getAttendees(UUID requestingUserId, UUID postId) {
        Post post = postRepository.findById(postId).orElseThrow(() -> new PostNotFoundException(postId));
        ensureExecOrPresidentOfClub(requestingUserId, post.getOwnerId());
        return postRsvpRepository.findAttendeesByPostId(postId);
    }

    @Transactional(readOnly = true)
    public List<PostRsvpRepository.TopRsvpPostDto> getTopRsvpPostsForClub(UUID requestingUserId, UUID clubId) {
        ensureExecOrPresidentOfClub(requestingUserId, clubId);
        return postRsvpRepository.findTopRsvpedPostsByClubId(clubId, PageRequest.of(0, 5));
    }

    private void ensureNotExecOrPresidentOfClub(UUID userId, UUID clubId) {
        ClubMembership membership = clubMembershipRepository
                .findByClubIdAndUserIdAndUnjoinAtIsNull(clubId, userId)
                .orElse(null);
        if (membership == null) {
            return;
        }
        if (membership.getRole() == ClubMembershipRole.CLUB_EXEC
                || membership.getRole() == ClubMembershipRole.CLUB_PRESIDENT) {
            throw new InsufficientPermissionsException();
        }
    }

    private void ensureExecOrPresidentOfClub(UUID userId, UUID clubId) {
        ClubMembership membership = clubMembershipRepository
                .findByClubIdAndUserIdAndUnjoinAtIsNull(clubId, userId)
                .orElseThrow(InsufficientPermissionsException::new);
        if (membership.getRole() != ClubMembershipRole.CLUB_EXEC
                && membership.getRole() != ClubMembershipRole.CLUB_PRESIDENT) {
            throw new InsufficientPermissionsException();
        }
    }
}
