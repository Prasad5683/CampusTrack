package com.campuslostfound.dto;

import com.campuslostfound.entity.Claim;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for Claim operations
 */
public class ClaimDTO {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotNull(message = "Item ID is required")
        private Long itemId;

        @NotNull(message = "Item type is required")
        private String itemType; // "LOST" or "FOUND"

        @NotBlank(message = "Claim message is required")
        private String claimMessage;

        private String proofDescription;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private ItemDTO.Response item;
        private String itemType;
        private ItemDTO.UserSummary claimant;
        private String claimMessage;
        private String proofDescription;
        private String proofImageUrl;
        private Claim.ClaimStatus status;
        private String adminNote;
        private LocalDateTime resolvedAt;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AdminAction {
        @NotNull(message = "Status is required")
        private Claim.ClaimStatus status;
        private String adminNote;
    }
}
