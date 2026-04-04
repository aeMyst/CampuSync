package com.campusync.backend.features.post.application;

import com.campusync.backend.features.post.persistence.Post;
import com.campusync.backend.features.post.persistence.PostRecurrenceType;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.post.persistence.PostStatus;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Runs every minute.
 * <ol>
 *   <li>Publishes all SCHEDULED posts whose {@code announce_at} is in the past.</li>
 *   <li>For each newly published post with a recurrence: spawns the next occurrence as a new
 *       SCHEDULED post, unless the series end date has passed.</li>
 * </ol>
 */
@Service
public class PostSchedulerService {

    private static final Logger log = LoggerFactory.getLogger(PostSchedulerService.class);

    private final PostRepository postRepository;

    public PostSchedulerService(PostRepository postRepository) {
        this.postRepository = postRepository;
    }

    @Scheduled(cron = "0 * * * * *")
    @Transactional
    public void publishDuePosts() {
        LocalDateTime now = LocalDateTime.now();
        List<Post> due = postRepository.findAllByStatusAndAnnounceAtBefore(PostStatus.SCHEDULED, now);

        if (due.isEmpty()) {
            return;
        }

        for (Post post : due) {
            post.setStatus(PostStatus.PUBLISHED);
            post.setUpdatedAt(now);
            postRepository.save(post);
            log.debug("Published post {}", post.getId());

            if (post.getRecurrenceType() != PostRecurrenceType.NONE) {
                spawnNextOccurrence(post, now);
            }
        }
    }

    private void spawnNextOccurrence(Post published, LocalDateTime now) {
        LocalDateTime nextAnnounceAt = calculateNext(
                published.getAnnounceAt(),
                published.getRecurrenceType(),
                published.getRecurrenceInterval()
        );

        LocalDateTime endAt = published.getRecurrenceEndAt();
        if (endAt != null && nextAnnounceAt.isAfter(endAt)) {
            log.debug("Recurring series for post {} has ended", published.getId());
            return;
        }

        // All occurrences in a series share the same parentPostId, which is the id of the
        // first post in the series.  If the published post already has a parentPostId, inherit
        // it; otherwise this post IS the original, so use its own id.
        UUID parentPostId = published.getParentPostId() != null
                ? published.getParentPostId()
                : published.getId();

        // Shift event start/end by the same interval as announceAt
        LocalDateTime nextEventStartAt = null;
        LocalDateTime nextEventEndAt = null;

        if (published.getEventStartAt() != null) {
            long diffSeconds = java.time.Duration.between(
                    published.getAnnounceAt(), nextAnnounceAt).getSeconds();
            nextEventStartAt = published.getEventStartAt().plusSeconds(diffSeconds);
            if (published.getEventEndAt() != null) {
                nextEventEndAt = published.getEventEndAt().plusSeconds(diffSeconds);
            }
        }

        Post next = new Post(
                UUID.randomUUID(),
                published.getOwnerType(),
                published.getOwnerId(),
                published.getAuthorId(),
                published.getTitle(),
                published.getContent(),
                nextAnnounceAt,
                PostStatus.SCHEDULED,
                published.getLinks(),
                published.getRecurrenceType(),
                published.getRecurrenceInterval(),
                published.getRecurrenceEndAt(),
                parentPostId,
                published.getEventDate()
        );

        next.setEventStartAt(nextEventStartAt);
        next.setEventEndAt(nextEventEndAt);
        next.setLocation(published.getLocation());

        postRepository.save(next);
        log.debug("Spawned next occurrence {} for series {}", next.getId(), published.getId());
    }

    private LocalDateTime calculateNext(LocalDateTime base, PostRecurrenceType type, Integer interval) {
        int step = interval != null && interval >= 1 ? interval : 1;
        return switch (type) {
            case DAILY -> base.plusDays(step);
            case WEEKLY -> base.plusWeeks(step);
            case MONTHLY -> base.plusMonths(step);
            case NONE -> throw new IllegalStateException("Cannot calculate next for NONE recurrence");
        };
    }
}
