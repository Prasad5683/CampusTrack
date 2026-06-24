package com.campuslostfound.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for Chat Messages
 */
public class MessageDTO {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotNull(message = "Receiver ID is required")
        private Long receiverId;

        @NotBlank(message = "Message is required")
        private String message;

        private String messageType;
        private Long relatedItemId;
        private String relatedItemType;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private UserInfo sender;
        private UserInfo receiver;
        private String message;
        private Boolean isRead;
        private String messageType;
        private String attachmentUrl;
        private Long relatedItemId;
        private String relatedItemType;
        private LocalDateTime timestamp;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfo {
        private Long id;
        private String name;
        private String profileImage;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ConversationSummary {
        private UserInfo otherUser;
        private String lastMessage;
        private LocalDateTime lastMessageTime;
        private Integer unreadCount;
        private Long relatedItemId;
        private String relatedItemType;
    }
}
