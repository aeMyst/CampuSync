package com.campusync.backend.features.club.api.controller;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.club.api.dto.AddClubMemberRequestDto;
import com.campusync.backend.features.club.api.dto.AddClubMemberResponseDto;
import com.campusync.backend.features.club.api.dto.ApproveClubResponseDto;
import com.campusync.backend.features.club.api.dto.ClubResponseDto;
import com.campusync.backend.features.club.api.dto.CreateClubRequestDto;
import com.campusync.backend.features.club.api.dto.CreateClubResponseDto;
import com.campusync.backend.features.club.api.dto.DenyClubRequestDto;
import com.campusync.backend.features.club.api.dto.DenyClubResponseDto;
import com.campusync.backend.features.club.api.dto.RemoveClubMemberResponseDto;
import com.campusync.backend.features.club.api.dto.TransferPresidentRequestDto;
import com.campusync.backend.features.club.api.dto.TransferPresidentResponseDto;
import com.campusync.backend.features.club.application.AddClubMemberService;
import com.campusync.backend.features.club.application.ApproveClubService;
import com.campusync.backend.features.club.application.CreateClubService;
import com.campusync.backend.features.club.application.DenyClubService;
import com.campusync.backend.features.club.application.GetClubService;
import com.campusync.backend.features.club.api.dto.UpdateClubLinksRequestDto;
import com.campusync.backend.features.club.application.RemoveClubMemberService;
import com.campusync.backend.features.club.application.TransferPresidentService;
import com.campusync.backend.features.club.application.UpdateClubLinksService;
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

/** REST endpoints for Club management. */
@RestController
@RequestMapping("/api/clubs")
public class ClubController {

    private final CreateClubService createClubService;
    private final ApproveClubService approveClubService;
    private final DenyClubService denyClubService;
    private final TransferPresidentService transferPresidentService;
    private final GetClubService getClubService;
    private final AddClubMemberService addClubMemberService;
    private final RemoveClubMemberService removeClubMemberService;
    private final UpdateClubLinksService updateClubLinksService;

    public ClubController(
            CreateClubService createClubService,
            ApproveClubService approveClubService,
            DenyClubService denyClubService,
            TransferPresidentService transferPresidentService,
            GetClubService getClubService,
            AddClubMemberService addClubMemberService,
            RemoveClubMemberService removeClubMemberService,
            UpdateClubLinksService updateClubLinksService
    ) {
        this.createClubService = createClubService;
        this.approveClubService = approveClubService;
        this.denyClubService = denyClubService;
        this.transferPresidentService = transferPresidentService;
        this.getClubService = getClubService;
        this.addClubMemberService = addClubMemberService;
        this.removeClubMemberService = removeClubMemberService;
        this.updateClubLinksService = updateClubLinksService;
    }

    @PostMapping
    @Operation(summary = "Create a club request (any authenticated user)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<CreateClubResponseDto> create(
            @Valid @RequestBody CreateClubRequestDto request,
            Principal principal
    ) {
        CreateClubResponseDto response = createClubService.create(request, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/{id}/approve")
    @Operation(summary = "Approve a club request (SU Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApproveClubResponseDto> approve(
            @PathVariable UUID id,
            Principal principal
    ) {
        ApproveClubResponseDto response = approveClubService.approve(id, principal.getName());
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/deny")
    @Operation(summary = "Deny a club request (SU Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<DenyClubResponseDto> deny(
            @PathVariable UUID id,
            @Valid @RequestBody DenyClubRequestDto request,
            Principal principal
    ) {
        DenyClubResponseDto response = denyClubService.deny(id, principal.getName(), request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/transfer-president")
    @Operation(summary = "Transfer club president role (Club President, SU Exec/President, or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<TransferPresidentResponseDto> transferPresident(
            @PathVariable UUID id,
            @Valid @RequestBody TransferPresidentRequestDto request,
            Principal principal
    ) {
        TransferPresidentResponseDto response = transferPresidentService.transfer(id, principal.getName(), request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/members")
    @Operation(summary = "Add a member to a club (Club Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<AddClubMemberResponseDto> addMember(
            @PathVariable UUID id,
            @Valid @RequestBody AddClubMemberRequestDto request,
            Principal principal
    ) {
        AddClubMemberResponseDto response = addClubMemberService.add(id, request, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{id}/members/{userId}")
    @Operation(summary = "Remove a member from a club (Club Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<RemoveClubMemberResponseDto> removeMember(
            @PathVariable UUID id,
            @PathVariable UUID userId,
            Principal principal
    ) {
        RemoveClubMemberResponseDto response = removeClubMemberService.remove(id, userId, principal.getName());
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @Operation(summary = "List clubs with optional filters", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<ClubResponseDto>> list(
            @RequestParam(required = false) UUID studentUnionId,
            @RequestParam(required = false) ApprovalStatus status
    ) {
        List<ClubResponseDto> response = getClubService.getAll(studentUnionId, status);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a single club by ID", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ClubResponseDto> getById(@PathVariable UUID id) {
        ClubResponseDto response = getClubService.getById(id);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/links")
    @Operation(summary = "Update social/external links for a club (Club Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ClubResponseDto> updateLinks(
            @PathVariable UUID id,
            @RequestBody UpdateClubLinksRequestDto request,
            Principal principal
    ) {
        ClubResponseDto response = updateClubLinksService.updateLinks(id, principal.getName(), request);
        return ResponseEntity.ok(response);
    }
}
