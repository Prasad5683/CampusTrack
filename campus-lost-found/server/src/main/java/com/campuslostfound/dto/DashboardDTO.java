package com.campuslostfound.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * DTO for Dashboard analytics data
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardDTO {

    // Admin dashboard stats
    private Long totalUsers;
    private Long totalLostItems;
    private Long totalFoundItems;
    private Long totalClaims;
    private Long pendingClaims;
    private Long resolvedItems;
    private Long activeItems;

    // User dashboard stats
    private Long myLostItems;
    private Long myFoundItems;
    private Long myClaims;
    private Long myPendingClaims;

    // Charts data
    private List<MonthlyStats> monthlyStats;
    private Map<String, Long> categoryDistribution;
    private Map<String, Long> statusDistribution;

    // Recent activity
    private List<ItemDTO.Response> recentLostItems;
    private List<ItemDTO.Response> recentFoundItems;
    private List<ClaimDTO.Response> recentClaims;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyStats {
        private String month;
        private Long lostItems;
        private Long foundItems;
        private Long resolvedItems;
    }
}
