package com.campuslostfound.controller;

import com.campuslostfound.dto.ApiResponse;
import com.campuslostfound.dto.ClaimDTO;
import com.campuslostfound.entity.Claim;
import com.campuslostfound.service.ClaimService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * Claim Controller - handles claim submissions and management
 */
@RestController
@RequestMapping("/api/claims")
@RequiredArgsConstructor
public class ClaimController {

    private final ClaimService claimService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ClaimDTO.Response>> submitClaim(
            @RequestPart("claim") @Valid ClaimDTO.Request request,
            @RequestPart(value = "proof", required = false) MultipartFile proofImage,
            @AuthenticationPrincipal UserDetails userDetails) {
        ClaimDTO.Response response = claimService.submitClaim(request, proofImage, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(response, "Claim submitted successfully!"));
    }

    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Page<ClaimDTO.Response>>> getMyClaims(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                claimService.getUserClaims(userDetails.getUsername(), page, size)));
    }

    @DeleteMapping("/{id}/cancel")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> cancelClaim(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        claimService.cancelClaim(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(null, "Claim cancelled successfully!"));
    }

    // Admin endpoints
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<ClaimDTO.Response>>> getAllClaims(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Claim.ClaimStatus status) {
        return ResponseEntity.ok(ApiResponse.success(
                claimService.getAllClaims(page, size, status)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ClaimDTO.Response>> updateClaimStatus(
            @PathVariable Long id,
            @Valid @RequestBody ClaimDTO.AdminAction action,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                claimService.updateClaimStatus(id, action, userDetails.getUsername()),
                "Claim status updated!"));
    }
}
