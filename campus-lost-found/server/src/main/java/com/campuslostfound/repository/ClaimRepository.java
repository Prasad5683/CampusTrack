package com.campuslostfound.repository;

import com.campuslostfound.entity.Claim;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Claim Repository
 */
@Repository
public interface ClaimRepository extends JpaRepository<Claim, Long> {

    Page<Claim> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    Page<Claim> findByStatusOrderByCreatedAtDesc(Claim.ClaimStatus status, Pageable pageable);

    List<Claim> findByLostItemIdOrderByCreatedAtDesc(Long lostItemId);

    List<Claim> findByFoundItemIdOrderByCreatedAtDesc(Long foundItemId);

    Optional<Claim> findByUserIdAndLostItemId(Long userId, Long lostItemId);

    Optional<Claim> findByUserIdAndFoundItemId(Long userId, Long foundItemId);

    Long countByStatus(Claim.ClaimStatus status);

    // Count ALL claims for a user (no status filter)
    Long countByUserId(Long userId);

    // Count claims for a user filtered by a specific status
    Long countByUserIdAndStatus(Long userId, Claim.ClaimStatus status);

    @Query("SELECT c FROM Claim c WHERE c.lostItem.createdBy.id = :ownerId OR c.foundItem.createdBy.id = :ownerId")
    Page<Claim> findClaimsForItemOwner(@Param("ownerId") Long ownerId, Pageable pageable);
}
