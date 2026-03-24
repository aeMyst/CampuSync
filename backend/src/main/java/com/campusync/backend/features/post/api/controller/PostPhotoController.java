package com.campusync.backend.features.post.api.controller;

import com.campusync.backend.features.post.api.dto.PostPhotoResponseDto;
import com.campusync.backend.features.post.application.DeletePostPhotoService;
import com.campusync.backend.features.post.application.GetPostPhotosService;
import com.campusync.backend.features.post.application.ReorderPostPhotosService;
import com.campusync.backend.features.post.application.UploadPostPhotoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.security.Principal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Manages photos attached to a post.
 *
 * <ul>
 *   <li>{@code GET  /api/posts/{postId}/photos}           — list in sequence order</li>
 *   <li>{@code POST /api/posts/{postId}/photos}           — upload a new photo (multipart)</li>
 *   <li>{@code DELETE /api/posts/{postId}/photos/{photoId}} — remove a single photo</li>
 *   <li>{@code PUT  /api/posts/{postId}/photos/reorder}   — reorder all photos</li>
 * </ul>
 */
@RestController
@RequestMapping("/api/posts/{postId}/photos")
public class PostPhotoController {

    private final GetPostPhotosService getPostPhotosService;
    private final UploadPostPhotoService uploadPostPhotoService;
    private final DeletePostPhotoService deletePostPhotoService;
    private final ReorderPostPhotosService reorderPostPhotosService;

    public PostPhotoController(
            GetPostPhotosService getPostPhotosService,
            UploadPostPhotoService uploadPostPhotoService,
            DeletePostPhotoService deletePostPhotoService,
            ReorderPostPhotosService reorderPostPhotosService
    ) {
        this.getPostPhotosService = getPostPhotosService;
        this.uploadPostPhotoService = uploadPostPhotoService;
        this.deletePostPhotoService = deletePostPhotoService;
        this.reorderPostPhotosService = reorderPostPhotosService;
    }

    @GetMapping
    @Operation(summary = "List photos for a post in display order", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<PostPhotoResponseDto>> list(@PathVariable UUID postId) {
        return ResponseEntity.ok(getPostPhotosService.getPhotos(postId));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a photo to a post", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<PostPhotoResponseDto> upload(
            @PathVariable UUID postId,
            @RequestParam("file") MultipartFile file,
            Principal principal
    ) {
        PostPhotoResponseDto response = uploadPostPhotoService.upload(postId, file, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{photoId}")
    @Operation(summary = "Delete a photo from a post", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> delete(
            @PathVariable UUID postId,
            @PathVariable UUID photoId,
            Principal principal
    ) {
        deletePostPhotoService.delete(photoId, principal.getName());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/reorder")
    @Operation(summary = "Reorder photos — supply all photo IDs in desired order", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<List<PostPhotoResponseDto>> reorder(
            @PathVariable UUID postId,
            @RequestBody List<UUID> orderedPhotoIds,
            Principal principal
    ) {
        return ResponseEntity.ok(reorderPostPhotosService.reorder(postId, orderedPhotoIds, principal.getName()));
    }
}
