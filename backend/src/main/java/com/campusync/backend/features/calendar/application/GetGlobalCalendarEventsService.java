package com.campusync.backend.features.calendar.application;

import com.campusync.backend.features.calendar.api.dto.GlobalCalendarEventDto;
import com.campusync.backend.features.club.persistence.ClubRepository;
import com.campusync.backend.features.post.persistence.Post;
import com.campusync.backend.features.post.persistence.PostOwnerType;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.post.persistence.PostStatus;
import com.campusync.backend.features.su.persistence.StudentUnionRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Returns all published posts that have event start/end dates set. */
@Service
public class GetGlobalCalendarEventsService {

    private final PostRepository postRepository;
    private final ClubRepository clubRepository;
    private final StudentUnionRepository studentUnionRepository;

    public GetGlobalCalendarEventsService(
            PostRepository postRepository,
            ClubRepository clubRepository,
            StudentUnionRepository studentUnionRepository
    ) {
        this.postRepository = postRepository;
        this.clubRepository = clubRepository;
        this.studentUnionRepository = studentUnionRepository;
    }

    @Transactional(readOnly = true)
    public List<GlobalCalendarEventDto> getEvents() {
        return postRepository
                .findAllByStatusAndEventStartAtIsNotNull(PostStatus.PUBLISHED)
                .stream()
                .map(this::toDto)
                .toList();
    }

    private GlobalCalendarEventDto toDto(Post post) {
        String ownerName = resolveOwnerName(post);
        return new GlobalCalendarEventDto(
                post.getId(),
                post.getOwnerId(),
                post.getOwnerType(),
                ownerName,
                post.getTitle(),
                post.getContent(),
                post.getLocation(),
                post.getEventStartAt(),
                post.getEventEndAt() != null
                        ? post.getEventEndAt()
                        : post.getEventStartAt().plusHours(1)
        );
    }

    private String resolveOwnerName(Post post) {
        if (post.getOwnerType() == PostOwnerType.CLUB) {
            return clubRepository.findById(post.getOwnerId())
                    .map(c -> c.getName())
                    .orElse("Unknown Club");
        } else {
            return studentUnionRepository.findById(post.getOwnerId())
                    .map(su -> su.getName())
                    .orElse("Unknown Student Union");
        }
    }
}