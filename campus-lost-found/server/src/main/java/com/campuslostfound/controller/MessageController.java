package com.campuslostfound.controller;

import com.campuslostfound.dto.ApiResponse;
import com.campuslostfound.dto.MessageDTO;
import com.campuslostfound.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/**
 * Message Controller - REST and WebSocket endpoints for chat
 */
@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    // REST endpoint to send message
    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<MessageDTO.Response>> sendMessage(
            @Valid @RequestBody MessageDTO.Request request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                messageService.sendMessage(request, userDetails.getUsername()),
                "Message sent!"));
    }

    // Get conversation with a specific user
    @GetMapping("/conversation/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Page<MessageDTO.Response>>> getConversation(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                messageService.getConversation(userId, userDetails.getUsername(), page, size)));
    }

    // Get all conversations
    @GetMapping("/conversations")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<MessageDTO.ConversationSummary>>> getConversations(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                messageService.getConversations(userDetails.getUsername())));
    }

    // Mark messages as read
    @PatchMapping("/read/{senderId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> markAsRead(
            @PathVariable Long senderId,
            @AuthenticationPrincipal UserDetails userDetails) {
        messageService.markAsRead(senderId, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(null, "Messages marked as read"));
    }

    // Get unread count
    @GetMapping("/unread-count")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                messageService.getUnreadCount(userDetails.getUsername())));
    }

    // WebSocket endpoint for real-time messaging
    @MessageMapping("/chat.send")
    public void sendMessageWS(@Payload MessageDTO.Request request, Principal principal) {
        messageService.sendMessage(request, principal.getName());
    }
}
