package com.campusync.backend.features.user.api.controller;

import com.campusync.backend.features.user.api.dto.ChangePasswordRequest;
import com.campusync.backend.features.user.api.dto.GetUserProfileResponse;
import com.campusync.backend.features.user.api.dto.UpdateProfileRequest;
import com.campusync.backend.features.user.api.dto.UpdateProfileResponse;
import com.campusync.backend.features.user.api.dto.UserMembershipsResponse;
import com.campusync.backend.features.user.application.ChangePasswordService;
import com.campusync.backend.features.user.application.DeleteUserAvatarService;
import com.campusync.backend.features.user.application.GetUserMembershipsService;
import com.campusync.backend.features.user.application.GetUserProfileService;
import com.campusync.backend.features.user.application.UpdateUserProfileService;
import com.campusync.backend.features.user.application.UploadUserAvatarService;
import com.campusync.backend.features.user.exceptions.InvalidCredentialsException;
import com.campusync.backend.features.user.exceptions.InvalidEmailException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** Endpoints for authenticated user self-service actions. */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final GetUserProfileService getProfileService;
    private final UpdateUserProfileService updateProfileService;
    private final ChangePasswordService changePasswordService;
    private final UploadUserAvatarService uploadAvatarService;
    private final DeleteUserAvatarService deleteAvatarService;
    private final GetUserMembershipsService getUserMembershipsService;

    public UserController(
            GetUserProfileService getProfileService,
            UpdateUserProfileService updateProfileService,
            ChangePasswordService changePasswordService,
            UploadUserAvatarService uploadAvatarService,
            DeleteUserAvatarService deleteAvatarService,
            GetUserMembershipsService getUserMembershipsService
    ) {
        this.getProfileService = getProfileService;
        this.updateProfileService = updateProfileService;
        this.changePasswordService = changePasswordService;
        this.uploadAvatarService = uploadAvatarService;
        this.deleteAvatarService = deleteAvatarService;
        this.getUserMembershipsService = getUserMembershipsService;
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user profile", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<GetUserProfileResponse> me(Principal principal) {
        return ResponseEntity.ok(getProfileService.getProfile(principal.getName()));
    }

    @PatchMapping("/me")
    @Operation(summary = "Update profile (firstName, lastName, email)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<UpdateProfileResponse> updateProfile(
            Principal principal,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(updateProfileService.update(principal.getName(), request));
    }

    @PatchMapping("/me/password")
    @Operation(summary = "Change password (current and new)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> changePassword(
            Principal principal,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        changePasswordService.changePassword(principal.getName(), request);
        return ResponseEntity.ok().build();
    }

    @PutMapping(value = "/me/avatar", consumes = "multipart/form-data")
    @Operation(summary = "Upload / replace profile picture", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Map<String, String>> uploadAvatar(
            Principal principal,
            @RequestParam("file") MultipartFile file
    ) {
        String avatarUrl = uploadAvatarService.upload(principal.getName(), file);
        return ResponseEntity.ok(Map.of("avatarUrl", avatarUrl));
    }

    @DeleteMapping("/me/avatar")
    @Operation(summary = "Remove profile picture", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> deleteAvatar(Principal principal) {
        deleteAvatarService.delete(principal.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me/memberships")
    @Operation(summary = "Get current user's active club and SU memberships", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<UserMembershipsResponse> getMemberships(Authentication auth) {
        return ResponseEntity.ok(getUserMembershipsService.execute(auth.getName()));
    }

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<Map<String, String>> handleInvalidCredentials(InvalidCredentialsException exception) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", exception.getMessage()));
    }

    @ExceptionHandler(InvalidEmailException.class)
    public ResponseEntity<Map<String, String>> handleInvalidEmail(InvalidEmailException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleUserNotFound(UsernameNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", ex.getMessage()));
    }

}


