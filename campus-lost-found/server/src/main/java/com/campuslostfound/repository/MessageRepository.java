package com.campuslostfound.repository;

import com.campuslostfound.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Message Repository for chat functionality
 */
@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    // Get conversation between two users
    @Query("SELECT m FROM Message m WHERE " +
           "(m.sender.id = :userId1 AND m.receiver.id = :userId2) OR " +
           "(m.sender.id = :userId2 AND m.receiver.id = :userId1) " +
           "ORDER BY m.timestamp ASC")
    Page<Message> findConversation(
            @Param("userId1") Long userId1,
            @Param("userId2") Long userId2,
            Pageable pageable
    );

    // Get all conversations for a user (latest message per conversation)
    @Query(value = "SELECT m.* FROM messages m " +
           "INNER JOIN (SELECT GREATEST(sender_id, receiver_id) as user1, " +
           "LEAST(sender_id, receiver_id) as user2, MAX(id) as max_id " +
           "FROM messages WHERE sender_id = :userId OR receiver_id = :userId " +
           "GROUP BY user1, user2) latest ON m.id = latest.max_id " +
           "ORDER BY m.timestamp DESC",
           nativeQuery = true)
    List<Message> findLatestConversations(@Param("userId") Long userId);

    // Count unread messages
    Long countBySenderIdAndReceiverIdAndIsRead(Long senderId, Long receiverId, Boolean isRead);

    // Mark messages as read
    @Modifying
    @Query("UPDATE Message m SET m.isRead = true WHERE m.sender.id = :senderId AND m.receiver.id = :receiverId")
    void markMessagesAsRead(@Param("senderId") Long senderId, @Param("receiverId") Long receiverId);

    // Total unread count for user
    @Query("SELECT COUNT(m) FROM Message m WHERE m.receiver.id = :userId AND m.isRead = false")
    Long countUnreadMessages(@Param("userId") Long userId);
}
