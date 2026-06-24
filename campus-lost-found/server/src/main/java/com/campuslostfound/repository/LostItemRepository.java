package com.campuslostfound.repository;

import com.campuslostfound.entity.LostItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * LostItem Repository with search and filter capabilities
 */
@Repository
public interface LostItemRepository extends JpaRepository<LostItem, Long> {

    // Search with filters
    @Query("SELECT l FROM LostItem l WHERE " +
           "(:keyword IS NULL OR LOWER(l.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(l.description) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(l.location) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "AND (:category IS NULL OR l.category = :category) " +
           "AND (:status IS NULL OR l.status = :status) " +
           "AND (:location IS NULL OR LOWER(l.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "AND (:dateFrom IS NULL OR l.createdAt >= :dateFrom) " +
           "AND (:dateTo IS NULL OR l.createdAt <= :dateTo)")
    Page<LostItem> searchItems(
            @Param("keyword") String keyword,
            @Param("category") LostItem.Category category,
            @Param("status") LostItem.ItemStatus status,
            @Param("location") String location,
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo,
            Pageable pageable
    );

    // Find by user
    Page<LostItem> findByCreatedByIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    // Find by category
    Page<LostItem> findByCategoryAndStatusOrderByCreatedAtDesc(
            LostItem.Category category, LostItem.ItemStatus status, Pageable pageable);

    // Count by status
    Long countByStatus(LostItem.ItemStatus status);

    // Count all items by a specific user
    Long countByCreatedById(Long userId);

    // Count by category
    @Query("SELECT l.category as category, COUNT(l) as count FROM LostItem l GROUP BY l.category")
    List<Map<String, Object>> countByCategory();

    // Monthly stats
    @Query("SELECT MONTH(l.createdAt) as month, YEAR(l.createdAt) as year, COUNT(l) as count " +
           "FROM LostItem l WHERE l.createdAt >= :startDate GROUP BY YEAR(l.createdAt), MONTH(l.createdAt)")
    List<Map<String, Object>> getMonthlyStats(@Param("startDate") LocalDateTime startDate);

    // Increment view count
    @Modifying
    @Query("UPDATE LostItem l SET l.viewCount = l.viewCount + 1 WHERE l.id = :id")
    void incrementViewCount(@Param("id") Long id);

    // Find similar items for AI matching
    @Query("SELECT l FROM LostItem l WHERE l.category = :category AND l.status = 'ACTIVE' " +
           "AND l.id != :excludeId ORDER BY l.createdAt DESC")
    List<LostItem> findSimilarItems(
            @Param("category") LostItem.Category category,
            @Param("excludeId") Long excludeId,
            Pageable pageable
    );

    // Recent items
    List<LostItem> findTop10ByStatusOrderByCreatedAtDesc(LostItem.ItemStatus status);
}
