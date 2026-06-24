package com.campuslostfound.service;

import com.campuslostfound.entity.LostItem;
import com.campuslostfound.entity.Notification;
import com.campuslostfound.entity.User;
import com.campuslostfound.repository.LostItemRepository;
import com.campuslostfound.repository.NotificationRepository;
import com.campuslostfound.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Notification Service — manages user notifications and real-time alerts.
 * WebSocket delivery is best-effort; failures are logged and swallowed.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final LostItemRepository lostItemRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public Notification createNotification(User user, String title, String message,
                                           Notification.NotificationType type,
                                           Long relatedId, String relatedType) {
        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .notificationType(type)
                .relatedId(relatedId)
                .relatedType(relatedType)
                .isRead(false)
                .build();

        notification = notificationRepository.save(notification);

        // Best-effort WebSocket push — never let this crash the main flow
        try {
            messagingTemplate.convertAndSendToUser(
                    user.getEmail(),
                    "/queue/notifications",
                    notification
            );
        } catch (Exception e) {
            log.debug("WebSocket notification skipped (client not connected): {}", e.getMessage());
        }

        return notification;
    }

    @Transactional(readOnly = true)
    public Page<Notification> getUserNotifications(String userEmail, int page, int size) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId(), pageable);
    }

    @Transactional(readOnly = true)
    public Long getUnreadCount(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return notificationRepository.countByUserIdAndIsRead(user.getId(), false);
    }

    @Transactional
    public void markAllAsRead(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        notificationRepository.markAllAsRead(user.getId());
    }

    @Transactional
    public void markAsRead(Long notificationId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        notificationRepository.markAsRead(notificationId, user.getId());
    }

    /**
     * Notify users who have active lost items in the same category
     * that a new matching found/lost item was posted.
     * Runs in a separate transaction so failures don't roll back item creation.
     */
    @Transactional
    public void notifyMatchingItems(LostItem.Category category, String itemTitle,
                                    User poster, String itemType) {
        try {
            // Find up to 10 active lost items in the same category (excluding poster's own)
            List<LostItem> matchingItems = lostItemRepository.findSimilarItems(
                    category, 0L, PageRequest.of(0, 10));

            for (LostItem matchItem : matchingItems) {
                // Skip if the poster is the same user
                if (matchItem.getCreatedBy().getId().equals(poster.getId())) continue;

                createNotification(
                        matchItem.getCreatedBy(),
                        "Potential Match Found!",
                        "A new " + itemType.toLowerCase() + " item '" + itemTitle
                                + "' might match your lost item '" + matchItem.getTitle() + "'",
                        Notification.NotificationType.ITEM_MATCHED,
                        matchItem.getId(),
                        "LOST_ITEM"
                );
            }
        } catch (Exception e) {
            // Never let notification logic crash item creation
            log.warn("Failed to send match notifications: {}", e.getMessage());
        }
    }
}
