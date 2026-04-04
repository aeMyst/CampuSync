package com.campusync.backend.features.calendar.application;

import com.campusync.backend.features.calendar.api.dto.GlobalCalendarEventDto;
import com.campusync.backend.features.post.persistence.Post;
import com.campusync.backend.features.post.persistence.PostRepository;
import com.campusync.backend.features.post.persistence.PostStatus;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Returns all published posts that have event start/end dates set. */
@Service
public class GetGlobalCalendarEventsService {

    private final PostRepository postRepository;

    public GetGlobalCalendarEventsService(PostRepository postRepository) {
        this.postRepository = postRepository;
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
        return new GlobalCalendarEventDto(
                post.getId(),
                post.getOwnerId(),
                post.getOwnerType(),
                post.getTitle(),
                post.getContent(),
                post.getLocation(),
                post.getEventStartAt(),
                post.getEventEndAt() != null
                        ? post.getEventEndAt()
                        : post.getEventStartAt().plusHours(1)
        );
    }
}