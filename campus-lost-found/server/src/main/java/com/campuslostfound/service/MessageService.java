package com.campuslostfound.service;

import com.campuslostfound.dto.MessageDTO;
import com.campuslostfound.entity.Message;
import com.campuslostfound.entity.User;
import com.campuslostfound.exception.ResourceNotFoundException;
import com.campuslostfound.repository.MessageRepository;
import com.campuslostfound.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Message Service - handles chat functionality
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public MessageDTO.Response sendMessage(MessageDTO.Request request, String senderEmail) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Sender not found"));

        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new ResourceNotFoundException("Receiver not found"));

        Message message = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .message(request.getMessage())
                .messageType(Message.MessageType.TEXT)
                .relatedItemId(request.getRelatedItemId())
                .relatedItemType(request.getRelatedItemType())
                .isRead(false)
                .build();

        message = messageRepository.save(message);

        MessageDTO.Response response = mapToMessageResponse(message);

        // Send real-time message via WebSocket
        try {
            messagingTemplate.convertAndSendToUser(
                    receiver.getEmail(),
                    "/queue/messages",
                    response
            );
        } catch (Exception e) {
            log.warn("Failed to send WebSocket message: {}", e.getMessage());
        }

        return response;
    }

    @Transactional(readOnly = true)
    public Page<MessageDTO.Response> getConversation(Long otherUserId, String userEmail, int page, int size) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Pageable pageable = PageRequest.of(page, size);
        return messageRepository.findConversation(user.getId(), otherUserId, pageable)
                .map(this::mapToMessageResponse);
    }

    @Transactional
    public List<MessageDTO.ConversationSummary> getConversations(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Message> latestMessages = messageRepository.findLatestConversations(user.getId());

        return latestMessages.stream().map(msg -> {
            User otherUser = msg.getSender().getId().equals(user.getId())
                    ? msg.getReceiver() : msg.getSender();

            Long unreadCount = messageRepository.countBySenderIdAndReceiverIdAndIsRead(
                    otherUser.getId(), user.getId(), false);

            return MessageDTO.ConversationSummary.builder()
                    .otherUser(MessageDTO.UserInfo.builder()
                            .id(otherUser.getId())
                            .name(otherUser.getName())
                            .profileImage(otherUser.getProfileImage())
                            .build())
                    .lastMessage(msg.getMessage())
                    .lastMessageTime(msg.getTimestamp())
                    .unreadCount(unreadCount.intValue())
                    .relatedItemId(msg.getRelatedItemId())
                    .relatedItemType(msg.getRelatedItemType())
                    .build();
        }).collect(Collectors.toList());
    }

    @Transactional
    public void markAsRead(Long senderId, String receiverEmail) {
        User receiver = userRepository.findByEmail(receiverEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        messageRepository.markMessagesAsRead(senderId, receiver.getId());
    }

    @Transactional(readOnly = true)
    public Long getUnreadCount(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return messageRepository.countUnreadMessages(user.getId());
    }

    private MessageDTO.Response mapToMessageResponse(Message message) {
        return MessageDTO.Response.builder()
                .id(message.getId())
                .sender(MessageDTO.UserInfo.builder()
                        .id(message.getSender().getId())
                        .name(message.getSender().getName())
                        .profileImage(message.getSender().getProfileImage())
                        .build())
                .receiver(MessageDTO.UserInfo.builder()
                        .id(message.getReceiver().getId())
                        .name(message.getReceiver().getName())
                        .profileImage(message.getReceiver().getProfileImage())
                        .build())
                .message(message.getMessage())
                .isRead(message.getIsRead())
                .messageType(message.getMessageType().name())
                .attachmentUrl(message.getAttachmentUrl())
                .relatedItemId(message.getRelatedItemId())
                .relatedItemType(message.getRelatedItemType())
                .timestamp(message.getTimestamp())
                .build();
    }
}
