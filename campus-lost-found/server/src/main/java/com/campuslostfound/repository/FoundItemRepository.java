package com.campuslostfound.repository;

import com.campuslostfound.entity.FoundItem;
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

/**
 * FoundItem Repository with search and filter capabilities
 */
@Repository
public interface FoundItemRepository extends JpaRepository<FoundItem, Long> {

    @Query("SELECT f FROM FoundItem f WHERE " +
           "(:keyword IS NULL OR LOWER(f.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(f.description) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(f.location) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "AND (:category IS NULL OR f.category = :category) " +
           "AND (:status IS NULL OR f.status = :status) " +
           "AND (:location IS NULL OR LOWER(f.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "AND (:dateFrom IS NULL OR f.createdAt >= :dateFrom) " +
           "AND (:dateTo IS NULL OR f.createdAt <= :dateTo)")
    Page<FoundItem> searchItems(
            @Param("keyword") String keyword,
            @Param("category") LostItem.Category category,
            @Param("status") LostItem.ItemStatus status,
            @Param("location") String location,
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo,
            Pageable pageable
    );

    Page<FoundItem> findByCreatedByIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    Long countByStatus(LostItem.ItemStatus status);

    // Count all items by a specific user
    Long countByCreatedById(Long userId);

    @Modifying
    @Query("UPDATE FoundItem f SET f.viewCount = f.viewCount + 1 WHERE f.id = :id")
    void incrementViewCount(@Param("id") Long id);

    @Query("SELECT f FROM FoundItem f WHERE f.category = :category AND f.status = 'ACTIVE' " +
           "AND f.id != :excludeId ORDER BY f.createdAt DESC")
    List<FoundItem> findSimilarItems(
            @Param("category") LostItem.Category category,
            @Param("excludeId") Long excludeId,
            Pageable pageable
    );

    List<FoundItem> findTop10ByStatusOrderByCreatedAtDesc(LostItem.ItemStatus status);
}
