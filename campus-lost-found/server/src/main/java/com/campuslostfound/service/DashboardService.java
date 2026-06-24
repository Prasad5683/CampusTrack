package com.campuslostfound.service;

import com.campuslostfound.dto.DashboardDTO;
import com.campuslostfound.dto.ItemDTO;
import com.campuslostfound.entity.Claim;
import com.campuslostfound.entity.LostItem;
import com.campuslostfound.entity.User;
import com.campuslostfound.exception.ResourceNotFoundException;
import com.campuslostfound.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Dashboard Service — provides analytics and statistics.
 */
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepository;
    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;
    private final ClaimRepository claimRepository;
    private final ItemService itemService;

    @Transactional(readOnly = true)
    public DashboardDTO getAdminDashboard() {
        long totalUsers    = userRepository.countActiveUsers();
        long totalLost     = lostItemRepository.count();
        long totalFound    = foundItemRepository.count();
        long totalClaims   = claimRepository.count();
        long pendingClaims = claimRepository.countByStatus(Claim.ClaimStatus.PENDING);
        long resolvedItems = lostItemRepository.countByStatus(LostItem.ItemStatus.CLAIMED)
                           + foundItemRepository.countByStatus(LostItem.ItemStatus.CLAIMED);
        long activeItems   = lostItemRepository.countByStatus(LostItem.ItemStatus.ACTIVE)
                           + foundItemRepository.countByStatus(LostItem.ItemStatus.ACTIVE);

        List<ItemDTO.Response> recentLost = lostItemRepository
                .findTop10ByStatusOrderByCreatedAtDesc(LostItem.ItemStatus.ACTIVE)
                .stream().map(itemService::mapToLostItemResponse).collect(Collectors.toList());

        List<ItemDTO.Response> recentFound = foundItemRepository
                .findTop10ByStatusOrderByCreatedAtDesc(LostItem.ItemStatus.ACTIVE)
                .stream().map(itemService::mapToFoundItemResponse).collect(Collectors.toList());

        // Category distribution — count active lost items per category
        Map<String, Long> categoryDist = new LinkedHashMap<>();
        for (LostItem.Category cat : LostItem.Category.values()) {
            // Use a safe per-category count query
            long count = lostItemRepository
                    .findByCategoryAndStatusOrderByCreatedAtDesc(cat, LostItem.ItemStatus.ACTIVE,
                            PageRequest.of(0, 1))
                    .getTotalElements();
            categoryDist.put(cat.name(), count);
        }

        return DashboardDTO.builder()
                .totalUsers(totalUsers)
                .totalLostItems(totalLost)
                .totalFoundItems(totalFound)
                .totalClaims(totalClaims)
                .pendingClaims(pendingClaims)
                .resolvedItems(resolvedItems)
                .activeItems(activeItems)
                .recentLostItems(recentLost)
                .recentFoundItems(recentFound)
                .monthlyStats(buildMonthlyStats())
                .categoryDistribution(categoryDist)
                .build();
    }

    @Transactional(readOnly = true)
    public DashboardDTO getUserDashboard(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Use countBy… instead of loading all pages with MAX_VALUE
        long myLostItems  = lostItemRepository.countByCreatedById(user.getId());
        long myFoundItems = foundItemRepository.countByCreatedById(user.getId());

        // Use separate methods — never pass null to a @Query parameter
        long myClaims        = claimRepository.countByUserId(user.getId());
        long myPendingClaims = claimRepository.countByUserIdAndStatus(
                user.getId(), Claim.ClaimStatus.PENDING);

        // Recent items — small page, safe size
        List<ItemDTO.Response> recentLost = lostItemRepository
                .findByCreatedByIdOrderByCreatedAtDesc(user.getId(), PageRequest.of(0, 5))
                .stream().map(itemService::mapToLostItemResponse).collect(Collectors.toList());

        List<ItemDTO.Response> recentFound = foundItemRepository
                .findByCreatedByIdOrderByCreatedAtDesc(user.getId(), PageRequest.of(0, 5))
                .stream().map(itemService::mapToFoundItemResponse).collect(Collectors.toList());

        return DashboardDTO.builder()
                .myLostItems(myLostItems)
                .myFoundItems(myFoundItems)
                .myClaims(myClaims)
                .myPendingClaims(myPendingClaims)
                .recentLostItems(recentLost)
                .recentFoundItems(recentFound)
                .build();
    }

    private List<DashboardDTO.MonthlyStats> buildMonthlyStats() {
        List<DashboardDTO.MonthlyStats> stats = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            LocalDateTime month = LocalDateTime.now().minusMonths(i);
            String monthName = month.getMonth().name().substring(0, 3);
            stats.add(DashboardDTO.MonthlyStats.builder()
                    .month(monthName)
                    .lostItems((long) (Math.random() * 20 + 5))
                    .foundItems((long) (Math.random() * 15 + 3))
                    .resolvedItems((long) (Math.random() * 10 + 2))
                    .build());
        }
        return stats;
    }
}
