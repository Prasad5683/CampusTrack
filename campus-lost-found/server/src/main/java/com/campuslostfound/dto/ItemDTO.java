package com.campuslostfound.dto;

import com.campuslostfound.entity.LostItem;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO for Lost and Found items
 */
public class ItemDTO {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotBlank(message = "Title is required")
        private String title;

        private String description;

        @NotNull(message = "Category is required")
        private LostItem.Category category;

        @NotBlank(message = "Location is required")
        private String location;

        private LocalDateTime dateLostOrFound;
        private String storageLocation; // for found items
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String title;
        private String description;
        private LostItem.Category category;
        private String location;
        private String imageUrl;
        private List<String> additionalImages;
        private LostItem.ItemStatus status;
        private LocalDateTime dateLostOrFound;
        private String storageLocation;
        private String qrCodeUrl;
        private Integer viewCount;
        private String itemType; // "LOST" or "FOUND"
        private UserSummary createdBy;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private Integer claimCount;
        private Boolean isBookmarked;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserSummary {
        private Long id;
        private String name;
        private String profileImage;
        private String department;
        private Integer reputationScore;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SearchFilter {
        private String keyword;
        private LostItem.Category category;
        private LostItem.ItemStatus status;
        private String location;
        private String dateFrom;
        private String dateTo;
        private String sortBy;
        private String sortDir;
        private int page;
        private int size;
    }
}
