package com.campusync.backend.features.club.api.controller;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.club.api.dto.AddClubMemberRequestDto;
import com.campusync.backend.features.club.api.dto.AddClubMemberResponseDto;
import com.campusync.backend.features.club.api.dto.ApproveClubResponseDto;
import com.campusync.backend.features.club.api.dto.ClubFollowersResponseDto;
import com.campusync.backend.features.club.api.dto.ClubMemberGrowthResponseDto;
import com.campusync.backend.features.club.api.dto.ClubMemberResponseDto;
import com.campusync.backend.features.club.api.dto.ClubResponseDto;
import com.campusync.backend.features.club.api.dto.CreateClubRequestDto;
import com.campusync.backend.features.club.api.dto.CreateClubResponseDto;
import com.campusync.backend.features.club.api.dto.DenyClubRequestDto;
import com.campusync.backend.features.club.api.dto.DenyClubResponseDto;
import com.campusync.backend.features.club.api.dto.RemoveClubMemberResponseDto;
import com.campusync.backend.features.club.api.dto.TransferPresidentRequestDto;
import com.campusync.backend.features.club.api.dto.TransferPresidentResponseDto;
import com.campusync.backend.features.club.api.dto.UpdateClubLinksRequestDto;
import com.campusync.backend.features.club.api.dto.UpdateClubMemberRoleRequestDto;
import com.campusync.backend.features.club.api.dto.UpdateClubMemberRoleResponseDto;
import com.campusync.backend.features.club.application.AddClubMemberService;
import com.campusync.backend.features.club.application.ApproveClubService;
import com.campusync.backend.features.club.application.CreateClubService;
import com.campusync.backend.features.club.application.DenyClubService;
import com.campusync.backend.features.club.application.FollowClubService;
import com.campusync.backend.features.club.application.GetClubMemberGrowthService;
import com.campusync.backend.features.club.application.GetClubMembersService;
import com.campusync.backend.features.club.application.UnfollowClubService;
import com.campusync.backend.features.club.application.GetClubService;
import com.campusync.backend.features.club.application.RemoveClubMemberService;
import com.campusync.backend.features.club.application.TransferPresidentService;
import com.campusync.backend.features.club.application.UpdateClubLinksService;
import com.campusync.backend.features.club.application.UpdateClubMemberRoleService;
import com.campusync.backend.features.club.application.UploadClubLogoService;
import com.campusync.backend.features.club.application.UploadClubBannerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/clubs")
public class ClubController {

    private final CreateClubService createClubService;
    private final ApproveClubService approveClubService;
    private final DenyClubService denyClubService;
    private final TransferPresidentService transferPresidentService;
    private final GetClubService getClubService;
    private final GetClubMembersService getClubMembersService;
    private final GetClubMemberGrowthService getClubMemberGrowthService;
    private final AddClubMemberService addClubMemberService;
    private final RemoveClubMemberService removeClubMemberService;
    private final UpdateClubLinksService updateClubLinksService;
    private final UpdateClubMemberRoleService updateClubMemberRoleService;
    private final UploadClubLogoService uploadClubLogoService;
    private final UploadClubBannerService uploadClubBannerService;
    private final FollowClubService followClubService;
    private final UnfollowClubService unfollowClubService;

    public ClubController(
            CreateClubService createClubService,
            ApproveClubService approveClubService,
            DenyClubService denyClubService,
            TransferPresidentService transferPresidentService,
            GetClubService getClubService,
            GetClubMembersService getClubMembersService,
            GetClubMemberGrowthService getClubMemberGrowthService,
            AddClubMemberService addClubMemberService,
            RemoveClubMemberService removeClubMemberService,
            UpdateClubLinksService updateClubLinksService,
            UpdateClubMemberRoleService updateClubMemberRoleService,
            UploadClubLogoService uploadClubLogoService,
            UploadClubBannerService uploadClubBannerService,
            FollowClubService followClubService,
            UnfollowClubService unfollowClubService
    ) {
        this.createClubService = createClubService;
        this.approveClubService = approveClubService;
        this.denyClubService = denyClubService;
        this.transferPresidentService = transferPresidentService;
        this.getClubService = getClubService;
        this.getClubMembersService = getClubMembersService;
        this.getClubMemberGrowthService = getClubMemberGrowthService;
        this.addClubMemberService = addClubMemberService;
        this.removeClubMemberService = removeClubMemberService;
        this.updateClubLinksService = updateClubLinksService;
        this.updateClubMemberRoleService = updateClubMemberRoleService;
        this.uploadClubLogoService = uploadClubLogoService;
        this.uploadClubBannerService = uploadClubBannerService;
        this.followClubService = followClubService;
        this.unfollowClubService = unfollowClubService;
    }

    @PostMapping
    @Operation(summary = "Create a club request (any authenticated user)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<CreateClubResponseDto> create(
            @Valid @RequestBody CreateClubRequestDto request,
            Principal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(createClubService.create(request, principal.getName()));
    }

    @PatchMapping("/{id}/approve")
    @Operation(summary = "Approve a club request (SU Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApproveClubResponseDto> approve(
            @PathVariable UUID id,
            Principal principal
    ) {
        return ResponseEntity.ok(approveClubService.approve(id, principal.getName()));
    }

    @PatchMapping("/{id}/deny")
    @Operation(summary = "Deny a club request (SU Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<DenyClubResponseDto> deny(
            @PathVariable UUID id,
            @Valid @RequestBody DenyClubRequestDto request,
            Principal principal
    ) {
        return ResponseEntity.ok(denyClubService.deny(id, principal.getName(), request));
    }

    @PostMapping("/{id}/transfer-president")
    @Operation(summary = "Transfer club president role", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<TransferPresidentResponseDto> transferPresident(
            @PathVariable UUID id,
            @Valid @RequestBody TransferPresidentRequestDto request,
            Principal principal
    ) {
        return ResponseEntity.ok(transferPresidentService.transfer(id, principal.getName(), request));
    }

    @PostMapping("/{id}/members")
    @Operation(summary = "Add a member to a club (Club Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<AddClubMemberResponseDto> addMember(
            @PathVariable UUID id,
            @Valid @RequestBody AddClubMemberRequestDto request,
            Principal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(addClubMemberService.add(id, request, principal.getName()));
    }

    @PatchMapping("/{id}/members/{userId}")
    @Operation(summary = "Update a club member's role (Club Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<UpdateClubMemberRoleResponseDto> updateMemberRole(
            @PathVariable UUID id,
            @PathVariable UUID userId,
            @Valid @RequestBody UpdateClubMemberRoleRequestDto request,
            Principal principal
    ) {
        return ResponseEntity.ok(
                updateClubMemberRoleService.updateRole(id, userId, request, principal.getName())
        );
    }

    @DeleteMapping("/{id}/members/{userId}")
    @Operation(summary = "Remove a member from a club (Club Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<RemoveClubMemberResponseDto> removeMember(
            @PathVariable UUID id,
            @PathVariable UUID userId,
            Principal principal
    ) {
        return ResponseEntity.ok(removeClubMemberService.remove(id, userId, principal.getName()));
    }

    @PostMapping("/{id}/follow")
    @Operation(summary = "Follow a club as a member (authenticated user)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ClubFollowersResponseDto> follow(
            @PathVariable UUID id,
            Principal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(followClubService.follow(id, principal.getName()));
    }

    @DeleteMapping("/{id}/follow")
    @Operation(summary = "Unfollow a club (authenticated user)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ClubFollowersResponseDto> unfollow(
            @PathVariable UUID id,
            Principal principal
    ) {
        return ResponseEntity.ok(unfollowClubService.unfollow(id, principal.getName()));
    }

    @GetMapping("/{id}/allmembers")
    @Operation(summary = "Get all active members of a club with their roles", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<ClubMemberResponseDto>> getMembers(@PathVariable UUID id) {
        return ResponseEntity.ok(getClubMembersService.getMembers(id));
    }

    @GetMapping("/{id}/members/growth")
    @Operation(summary = "Get new member count for a club within a rolling window", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ClubMemberGrowthResponseDto> getMemberGrowth(
            @PathVariable UUID id,
            @RequestParam(defaultValue = "30") int days
    ) {
        return ResponseEntity.ok(getClubMemberGrowthService.execute(id, days));
    }

    @GetMapping
    @Operation(summary = "List clubs with optional filters", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<ClubResponseDto>> list(
            @RequestParam(required = false) UUID universityId,
            @RequestParam(required = false) UUID studentUnionId,
            @RequestParam(required = false) ApprovalStatus status
    ) {
        return ResponseEntity.ok(getClubService.getAll(universityId, studentUnionId, status));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a single club by ID", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ClubResponseDto> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(getClubService.getById(id));
    }

    @PatchMapping("/{id}/links")
    @Operation(summary = "Update social/external links for a club", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ClubResponseDto> updateLinks(
            @PathVariable UUID id,
            @RequestBody UpdateClubLinksRequestDto request,
            Principal principal
    ) {
        return ResponseEntity.ok(updateClubLinksService.updateLinks(id, principal.getName(), request));
    }

    @PostMapping("/{id}/logo")
    @Operation(summary = "Upload or replace the club logo", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> uploadLogo(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file
    ) {
        uploadClubLogoService.upload(id, file);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/banner")
    @Operation(summary = "Upload or replace the club banner", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> uploadBanner(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file
    ) {
        uploadClubBannerService.upload(id, file);
        return ResponseEntity.noContent().build();
    }
}