package com.campusync.backend.features.su.api.controller;

import com.campusync.backend.features.su.api.dto.AddSuMemberRequestDto;
import com.campusync.backend.features.su.api.dto.AddSuMemberResponseDto;
import com.campusync.backend.features.su.api.dto.CreateSuRequestDto;
import com.campusync.backend.features.su.api.dto.CreateSuResponseDto;
import com.campusync.backend.features.su.api.dto.RemoveSuMemberResponseDto;
import com.campusync.backend.features.su.api.dto.UpdateSuEmailsRequestDto;
import com.campusync.backend.features.su.api.dto.SuResponseDto;
import com.campusync.backend.features.su.api.dto.UpdateSuLinksRequestDto;
import com.campusync.backend.features.su.api.dto.UpdateSuLinksResponseDto;
import com.campusync.backend.features.su.application.AddSuMemberService;
import com.campusync.backend.features.su.application.CreateSuService;
import com.campusync.backend.features.su.application.GetSuService;
import com.campusync.backend.features.su.application.RemoveSuMemberService;
import com.campusync.backend.features.su.application.UpdateSuEmailsService;
import com.campusync.backend.features.su.application.UpdateSuLinksService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** REST endpoints for Student Union management. */
@RestController
@RequestMapping("/api/su")
public class SuController {

    private final CreateSuService createSuService;
    private final GetSuService getSuService;
    private final AddSuMemberService addSuMemberService;
    private final RemoveSuMemberService removeSuMemberService;
    private final UpdateSuLinksService updateSuLinksService;
    private final UpdateSuEmailsService updateSuEmailsService;

    public SuController(
            CreateSuService createSuService,
            GetSuService getSuService,
            AddSuMemberService addSuMemberService,
            RemoveSuMemberService removeSuMemberService,
            UpdateSuLinksService updateSuLinksService,
            UpdateSuEmailsService updateSuEmailsService
    ) {
        this.createSuService = createSuService;
        this.getSuService = getSuService;
        this.addSuMemberService = addSuMemberService;
        this.removeSuMemberService = removeSuMemberService;
        this.updateSuLinksService = updateSuLinksService;
        this.updateSuEmailsService = updateSuEmailsService;
    }


    @GetMapping
    @Operation(summary = "Get the Student Union for a university", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<SuResponseDto> getByUniversity(@RequestParam UUID universityId) {
        return getSuService.getByUniversityId(universityId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a Student Union (ADMIN only)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<CreateSuResponseDto> create(
            @Valid @RequestBody CreateSuRequestDto request,
            Principal principal
    ) {
        CreateSuResponseDto response = createSuService.create(request, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/{id}/members")
    @Operation(summary = "Add a member to an SU (SU Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<AddSuMemberResponseDto> addMember(
            @PathVariable UUID id,
            @Valid @RequestBody AddSuMemberRequestDto request,
            Principal principal
    ) {
        AddSuMemberResponseDto response = addSuMemberService.add(id, request, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{id}/members/{userId}")
    @Operation(summary = "Remove a member from an SU (SU Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<RemoveSuMemberResponseDto> removeMember(
            @PathVariable UUID id,
            @PathVariable UUID userId,
            Principal principal
    ) {
        RemoveSuMemberResponseDto response = removeSuMemberService.remove(id, userId, principal.getName());
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/links")
    @Operation(summary = "Update social/external links for an SU (SU Exec/President or ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<UpdateSuLinksResponseDto> updateLinks(
            @PathVariable UUID id,
            @RequestBody UpdateSuLinksRequestDto request,
            Principal principal
    ) {
        UpdateSuLinksResponseDto response = updateSuLinksService.updateLinks(id, principal.getName(), request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SuResponseDto> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(getSuService.getById(id));
    }

    @PatchMapping("/{id}/emails")
    public ResponseEntity<SuResponseDto> updateEmails(
        @PathVariable UUID id,
        @RequestBody UpdateSuEmailsRequestDto request
    ) {
        return ResponseEntity.ok(updateSuEmailsService.update(id, request));
    }
}
