package com.campusync.backend.features.post.persistence;

import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PostRsvpRepository extends JpaRepository<PostRsvp, UUID> {

    boolean existsByPostIdAndUserId(UUID postId, UUID userId);

    int deleteByPostIdAndUserId(UUID postId, UUID userId);

    long countByPostId(UUID postId);

    @Query(
            value = """
                    SELECT
                        pr.user_id AS userId,
                        u.first_name AS firstName,
                        u.last_name AS lastName,
                        u.avatar_url AS avatarUrl
                    FROM post_rsvps pr
                    JOIN users u ON u.user_id = pr.user_id
                    WHERE pr.post_id = :postId
                    ORDER BY pr.created_at ASC
                    """,
            nativeQuery = true
    )
    List<RsvpAttendeeDto> findAttendeesByPostId(@Param("postId") UUID postId);

    @Query(
            value = """
                    SELECT
                        pr.post_id AS postId,
                        p.title AS title,
                        COUNT(*) AS rsvpCount,
                        p.max_attendees AS maxAttendees
                    FROM post_rsvps pr
                    JOIN posts p ON p.id = pr.post_id
                    WHERE p.owner_type = 'CLUB'
                      AND p.owner_id = :clubId
                    GROUP BY pr.post_id, p.title, p.max_attendees
                    ORDER BY COUNT(*) DESC
                    """,
            nativeQuery = true
    )
    List<TopRsvpPostDto> findTopRsvpedPostsByClubId(@Param("clubId") UUID clubId, Pageable pageable);

    interface RsvpAttendeeDto {
        UUID getUserId();
        String getFirstName();
        String getLastName();
        String getAvatarUrl();
    }

    interface TopRsvpPostDto {
        UUID getPostId();
        String getTitle();
        long getRsvpCount();
        Integer getMaxAttendees();
    }
}
