package com.campusync.backend.features.club.persistence;

import com.campusync.backend.common.enums.ApprovalStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/**
 * Represents a Club tied to a specific Student Union.
 * A Club starts in PENDING status and must be approved by the SU before it is active.
 */
@Entity
@Table(name = "clubs")
public class Club {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "acronym", length = 16)
    private String acronym;

    @Column(name = "description")
    private String description;

    /** FK to the Student Union this club belongs to. */
    @Column(name = "student_union_id", nullable = false)
    private UUID studentUnionId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ApprovalStatus status;

    /** The user who submitted the creation request; automatically assigned CLUB_PRESIDENT. */
    @Column(name = "requested_user_id", nullable = false)
    private UUID requestedUserId;

    /** Populated only when the club is denied; null otherwise. */
    @Column(name = "deny_reason")
    private String denyReason;

    /**
     * Optional social/external URLs for the club. All four are independent — a club may
     * populate any subset. NULL means the link has not been set (or was explicitly cleared).
     * Maximum 512 characters each to accommodate long UTM-tagged URLs.
     */
    @Column(name = "discord_url")
    private String discordUrl;

    @Column(name = "linkedin_url")
    private String linkedinUrl;

    @Column(name = "instagram_url")
    private String instagramUrl;

    @Column(name = "external_url")
    private String externalUrl;

    @Column(name = "logo_url")
    private String logoUrl;

    @Column(name = "logo_path")
    private String logoPath;

    /**
     * bannerUrl is the public-facing URL stored in the DB and returned to the frontend.
     * It includes a ?v=timestamp query param so each upload produces a unique URL,
     * busting any browser cache without requiring cache-control coordination.
     *
     * bannerPath is the internal SeaweedFS filer path used only by MediaController
     * to fetch the raw bytes. Always overwritten at the same path on re-upload.
     */
    @Column(name = "banner_url")
    private String bannerUrl;

    @Column(name = "banner_path")
    private String bannerPath;

    protected Club() {
    }

    public Club(UUID id, String name, String description, UUID studentUnionId, ApprovalStatus status, UUID requestedUserId) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.studentUnionId = studentUnionId;
        this.status = status;
        this.requestedUserId = requestedUserId;
        this.denyReason = null;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAcronym() {
        return acronym;
    }

    public void setAcronym(String acronym) {
        this.acronym = acronym;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public UUID getStudentUnionId() {
        return studentUnionId;
    }

    public void setStudentUnionId(UUID studentUnionId) {
        this.studentUnionId = studentUnionId;
    }

    public ApprovalStatus getStatus() {
        return status;
    }

    public void setStatus(ApprovalStatus status) {
        this.status = status;
    }

    public UUID getRequestedUserId() {
        return requestedUserId;
    }

    public void setRequestedUserId(UUID requestedUserId) {
        this.requestedUserId = requestedUserId;
    }

    public String getDenyReason() {
        return denyReason;
    }

    public void setDenyReason(String denyReason) {
        this.denyReason = denyReason;
    }

    public String getDiscordUrl() {
        return discordUrl;
    }

    public void setDiscordUrl(String discordUrl) {
        this.discordUrl = discordUrl;
    }

    public String getLinkedinUrl() {
        return linkedinUrl;
    }

    public void setLinkedinUrl(String linkedinUrl) {
        this.linkedinUrl = linkedinUrl;
    }

    public String getInstagramUrl() {
        return instagramUrl;
    }

    public void setInstagramUrl(String instagramUrl) {
        this.instagramUrl = instagramUrl;
    }

    public String getExternalUrl() {
        return externalUrl;
    }

    public void setExternalUrl(String externalUrl) {
        this.externalUrl = externalUrl;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }

    public String getLogoPath() {
        return logoPath;
    }

    public void setLogoPath(String logoPath) {
        this.logoPath = logoPath;
    }

    public String getBannerUrl() {
        return bannerUrl;
    }

    public void setBannerUrl(String bannerUrl) {
        this.bannerUrl = bannerUrl;
    }

    public String getBannerPath() {
        return bannerPath;
    }

    public void setBannerPath(String bannerPath) {
        this.bannerPath = bannerPath;
    }
}
