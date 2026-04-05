package com.campusync.backend.features.club.persistence;

import com.campusync.backend.features.tags.persistence.Tag;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.UUID;

@Entity
@Table(
        name = "club_tags",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_club_tag",
                columnNames = {"club_id", "tag_id"}
        )
)
public class ClubTag {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "club_id", nullable = false)
    private UUID clubId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tag_id", nullable = false)
    private Tag tag;

    protected ClubTag() {
    }

    public ClubTag(UUID id, UUID clubId, Tag tag) {
        this.id = id;
        this.clubId = clubId;
        this.tag = tag;
    }

    public UUID getId() { return id; }

    public UUID getClubId() { return clubId; }

    public Tag getTag() { return tag; }
}
