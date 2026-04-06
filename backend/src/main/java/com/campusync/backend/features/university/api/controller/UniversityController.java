package com.campusync.backend.features.university.api.controller;

import com.campusync.backend.common.enums.ApprovalStatus;
import com.campusync.backend.features.university.api.dto.ApproveUniversityResponseDto;
import com.campusync.backend.features.university.api.dto.CreateUniversityResponseDto;
import com.campusync.backend.features.university.api.dto.DenyUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.DenyUniversityResponseDto;
import com.campusync.backend.features.university.api.dto.InitiateUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.InitiateUniversityResponseDto;
import com.campusync.backend.features.university.api.dto.MyUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.ResendOtpRequestDto;
import com.campusync.backend.features.university.api.dto.ResendOtpResponseDto;
import com.campusync.backend.features.university.api.dto.PublicUniversityDto;
import com.campusync.backend.features.university.api.dto.UniversityListItemDto;
import com.campusync.backend.features.university.api.dto.UpdateUniversityRequestDto;
import com.campusync.backend.features.university.api.dto.VerifyUniversityEmailRequestDto;
import com.campusync.backend.features.university.application.ApproveUniversityService;
import com.campusync.backend.features.university.application.GetApprovedUniversitiesService;
import com.campusync.backend.features.university.application.DenyUniversityService;
import com.campusync.backend.features.university.application.GetMyUniversityRequestService;
import com.campusync.backend.features.university.application.InitiateUniversityVerificationService;
import com.campusync.backend.features.university.application.ListUniversitiesService;
import com.campusync.backend.features.university.application.ResendUniversityOtpService;
import com.campusync.backend.features.university.application.UpdateUniversityService;
import com.campusync.backend.features.university.application.VerifyUniversityEmailService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** REST endpoints for university registration and approval workflow. */
@RestController
@RequestMapping("/api/universities")
public class UniversityController {

    private final InitiateUniversityVerificationService initiateService;
    private final VerifyUniversityEmailService verifyService;
    private final ResendUniversityOtpService resendOtpService;
    private final ListUniversitiesService listUniversitiesService;
    private final GetMyUniversityRequestService getMyUniversityRequestService;
    private final ApproveUniversityService approveUniversityService;
    private final DenyUniversityService denyUniversityService;
    private final GetApprovedUniversitiesService getApprovedUniversitiesService;
    private final UpdateUniversityService updateUniversityService;

    public UniversityController(
            InitiateUniversityVerificationService initiateService,
            VerifyUniversityEmailService verifyService,
            ResendUniversityOtpService resendOtpService,
            ListUniversitiesService listUniversitiesService,
            GetMyUniversityRequestService getMyUniversityRequestService,
            ApproveUniversityService approveUniversityService,
            DenyUniversityService denyUniversityService,
            GetApprovedUniversitiesService getApprovedUniversitiesService,
            UpdateUniversityService updateUniversityService
    ) {
        this.initiateService = initiateService;
        this.verifyService = verifyService;
        this.resendOtpService = resendOtpService;
        this.listUniversitiesService = listUniversitiesService;
        this.getMyUniversityRequestService = getMyUniversityRequestService;
        this.approveUniversityService = approveUniversityService;
        this.denyUniversityService = denyUniversityService;
        this.getApprovedUniversitiesService = getApprovedUniversitiesService;
        this.updateUniversityService = updateUniversityService;
    }

    // ── Public endpoints (no JWT required) ───────────────────────────────────

    @PostMapping("/initiate-request")
    @Operation(summary = "Start university registration — sends OTP to the provided email")
    public ResponseEntity<InitiateUniversityResponseDto> initiateRequest(
            @Valid @RequestBody InitiateUniversityRequestDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(initiateService.initiate(request));
    }

    @PostMapping("/verify-email")
    @Operation(summary = "Verify OTP and create university + user account")
    public ResponseEntity<CreateUniversityResponseDto> verifyEmail(
            @Valid @RequestBody VerifyUniversityEmailRequestDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(verifyService.verify(request.verificationId(), request.otpCode()));
    }

    @PostMapping("/resend-otp")
    @Operation(summary = "Resend OTP for an existing verification")
    public ResponseEntity<ResendOtpResponseDto> resendOtp(
            @RequestBody ResendOtpRequestDto request
    ) {
        return ResponseEntity.ok(resendOtpService.resend(request));
    }

    @GetMapping("/approved")
    @Operation(summary = "List approved universities (public)")
    public ResponseEntity<List<PublicUniversityDto>> getApprovedUniversities() {
        return ResponseEntity.ok(getApprovedUniversitiesService.getApproved());
    }

    // ── Authenticated endpoints ───────────────────────────────────────────────

    @GetMapping("/my-request")
    @Operation(summary = "Get the authenticated user's university request", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<MyUniversityRequestDto> getMyRequest(Principal principal) {
        return ResponseEntity.ok(getMyUniversityRequestService.getMyRequest(principal.getName()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List universities (ADMIN only)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<UniversityListItemDto>> listUniversities(
            @RequestParam(name = "status", required = false) ApprovalStatus status
    ) {
        return ResponseEntity.ok(listUniversitiesService.list(status));
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Approve a university registration request (ADMIN only)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApproveUniversityResponseDto> approve(
            @PathVariable UUID id,
            Principal principal
    ) {
        return ResponseEntity.ok(approveUniversityService.approve(id, principal.getName()));
    }

    @PatchMapping("/{id}/deny")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Deny a university registration request (ADMIN only)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<DenyUniversityResponseDto> deny(
            @PathVariable UUID id,
            @Valid @RequestBody DenyUniversityRequestDto request,
            Principal principal
    ) {
        return ResponseEntity.ok(denyUniversityService.deny(id, principal.getName(), request));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update university name and/or accent colour (ADMIN only)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<UniversityListItemDto> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUniversityRequestDto request
    ) {
        return ResponseEntity.ok(updateUniversityService.update(id, request));
    }
}

