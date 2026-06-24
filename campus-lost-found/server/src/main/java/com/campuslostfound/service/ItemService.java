package com.campuslostfound.service;

import com.campuslostfound.dto.ItemDTO;
import com.campuslostfound.entity.FoundItem;
import com.campuslostfound.entity.LostItem;
import com.campuslostfound.entity.User;
import com.campuslostfound.exception.BadRequestException;
import com.campuslostfound.exception.ForbiddenException;
import com.campuslostfound.exception.ResourceNotFoundException;
import com.campuslostfound.repository.FoundItemRepository;
import com.campuslostfound.repository.LostItemRepository;
import com.campuslostfound.repository.UserRepository;
import com.campuslostfound.util.QRCodeUtil;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Item Service - handles CRUD for Lost and Found items
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ItemService {

    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;
    private final NotificationService notificationService;
    private final QRCodeUtil qrCodeUtil;
    private final ObjectMapper objectMapper;

    // ==================== LOST ITEMS ====================

    @Transactional
    public ItemDTO.Response createLostItem(ItemDTO.Request request, List<MultipartFile> images, String userEmail) {
        User user = getUserByEmail(userEmail);

        LostItem item = LostItem.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .location(request.getLocation())
                .dateLost(request.getDateLostOrFound())
                .status(LostItem.ItemStatus.ACTIVE)
                .createdBy(user)
                .viewCount(0)
                .build();

        // Upload images
        if (images != null && !images.isEmpty()) {
            String mainImageUrl = cloudinaryService.uploadImage(images.get(0), "lost-items");
            item.setImageUrl(mainImageUrl);

            if (images.size() > 1) {
                List<String> additionalUrls = images.subList(1, Math.min(images.size(), 5))
                        .stream()
                        .map(img -> cloudinaryService.uploadImage(img, "lost-items"))
                        .collect(Collectors.toList());
                item.setAdditionalImages(toJson(additionalUrls));
            }
        }

        item = lostItemRepository.save(item);

        // Generate QR code — best effort, never crash item creation
        try {
            String qrUrl = qrCodeUtil.generateQRCode("LOST", item.getId());
            if (qrUrl != null) {
                item.setQrCodeUrl(qrUrl);
                item = lostItemRepository.save(item);
            }
        } catch (Exception e) {
            log.warn("QR code generation failed for lost item {}: {}", item.getId(), e.getMessage());
        }

        // Notify matching found items — best effort
        try {
            notificationService.notifyMatchingItems(item.getCategory(), item.getTitle(), user, "LOST");
        } catch (Exception e) {
            log.warn("Match notification failed: {}", e.getMessage());
        }

        log.info("Lost item created: {} by user: {}", item.getId(), userEmail);
        return mapToLostItemResponse(item);
    }

    @Transactional(readOnly = true)
    public Page<ItemDTO.Response> getLostItems(ItemDTO.SearchFilter filter) {
        Pageable pageable = buildPageable(filter);
        LocalDateTime dateFrom = parseDate(filter.getDateFrom());
        LocalDateTime dateTo = parseDate(filter.getDateTo());

        Page<LostItem> items = lostItemRepository.searchItems(
                filter.getKeyword(), filter.getCategory(), filter.getStatus(),
                filter.getLocation(), dateFrom, dateTo, pageable
        );

        return items.map(this::mapToLostItemResponse);
    }

    @Transactional
    public ItemDTO.Response getLostItemById(Long id) {
        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lost item not found with id: " + id));
        lostItemRepository.incrementViewCount(id);
        return mapToLostItemResponse(item);
    }

    @Transactional
    public ItemDTO.Response updateLostItem(Long id, ItemDTO.Request request, String userEmail) {
        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lost item not found"));

        validateOwnership(item.getCreatedBy().getEmail(), userEmail);

        item.setTitle(request.getTitle());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setLocation(request.getLocation());
        if (request.getDateLostOrFound() != null) {
            item.setDateLost(request.getDateLostOrFound());
        }

        return mapToLostItemResponse(lostItemRepository.save(item));
    }

    @Transactional
    public void deleteLostItem(Long id, String userEmail, boolean isAdmin) {
        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lost item not found"));

        if (!isAdmin) {
            validateOwnership(item.getCreatedBy().getEmail(), userEmail);
        }

        item.setStatus(LostItem.ItemStatus.REMOVED);
        lostItemRepository.save(item);
        log.info("Lost item {} removed by {}", id, userEmail);
    }

    // ==================== FOUND ITEMS ====================

    @Transactional
    public ItemDTO.Response createFoundItem(ItemDTO.Request request, List<MultipartFile> images, String userEmail) {
        User user = getUserByEmail(userEmail);

        FoundItem item = FoundItem.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .location(request.getLocation())
                .dateFound(request.getDateLostOrFound())
                .storageLocation(request.getStorageLocation())
                .status(LostItem.ItemStatus.ACTIVE)
                .createdBy(user)
                .viewCount(0)
                .build();

        if (images != null && !images.isEmpty()) {
            String mainImageUrl = cloudinaryService.uploadImage(images.get(0), "found-items");
            item.setImageUrl(mainImageUrl);

            if (images.size() > 1) {
                List<String> additionalUrls = images.subList(1, Math.min(images.size(), 5))
                        .stream()
                        .map(img -> cloudinaryService.uploadImage(img, "found-items"))
                        .collect(Collectors.toList());
                item.setAdditionalImages(toJson(additionalUrls));
            }
        }

        item = foundItemRepository.save(item);

        // Generate QR code — best effort
        try {
            String qrUrl = qrCodeUtil.generateQRCode("FOUND", item.getId());
            if (qrUrl != null) {
                item.setQrCodeUrl(qrUrl);
                item = foundItemRepository.save(item);
            }
        } catch (Exception e) {
            log.warn("QR code generation failed for found item {}: {}", item.getId(), e.getMessage());
        }

        // Notify matching lost items — best effort
        try {
            notificationService.notifyMatchingItems(item.getCategory(), item.getTitle(), user, "FOUND");
        } catch (Exception e) {
            log.warn("Match notification failed: {}", e.getMessage());
        }

        log.info("Found item created: {} by user: {}", item.getId(), userEmail);
        return mapToFoundItemResponse(item);
    }

    @Transactional(readOnly = true)
    public Page<ItemDTO.Response> getFoundItems(ItemDTO.SearchFilter filter) {
        Pageable pageable = buildPageable(filter);
        LocalDateTime dateFrom = parseDate(filter.getDateFrom());
        LocalDateTime dateTo = parseDate(filter.getDateTo());

        Page<FoundItem> items = foundItemRepository.searchItems(
                filter.getKeyword(), filter.getCategory(), filter.getStatus(),
                filter.getLocation(), dateFrom, dateTo, pageable
        );

        return items.map(this::mapToFoundItemResponse);
    }

    @Transactional
    public ItemDTO.Response getFoundItemById(Long id) {
        FoundItem item = foundItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Found item not found with id: " + id));
        foundItemRepository.incrementViewCount(id);
        return mapToFoundItemResponse(item);
    }

    @Transactional
    public ItemDTO.Response updateFoundItem(Long id, ItemDTO.Request request, String userEmail) {
        FoundItem item = foundItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Found item not found"));

        validateOwnership(item.getCreatedBy().getEmail(), userEmail);

        item.setTitle(request.getTitle());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setLocation(request.getLocation());
        item.setStorageLocation(request.getStorageLocation());

        return mapToFoundItemResponse(foundItemRepository.save(item));
    }

    // ==================== MATCHING ====================

    public List<ItemDTO.Response> getSuggestedMatches(Long itemId, String itemType) {
        if ("LOST".equals(itemType)) {
            LostItem lostItem = lostItemRepository.findById(itemId)
                    .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
            return foundItemRepository.findSimilarItems(lostItem.getCategory(), itemId,
                    PageRequest.of(0, 5)).stream()
                    .map(this::mapToFoundItemResponse)
                    .collect(Collectors.toList());
        } else {
            FoundItem foundItem = foundItemRepository.findById(itemId)
                    .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
            return lostItemRepository.findSimilarItems(foundItem.getCategory(), itemId,
                    PageRequest.of(0, 5)).stream()
                    .map(this::mapToLostItemResponse)
                    .collect(Collectors.toList());
        }
    }

    // ==================== HELPERS ====================

    private Pageable buildPageable(ItemDTO.SearchFilter filter) {
        String sortBy = filter.getSortBy() != null ? filter.getSortBy() : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(filter.getSortDir())
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        return PageRequest.of(
                Math.max(0, filter.getPage()),
                filter.getSize() > 0 ? filter.getSize() : 12,
                Sort.by(direction, sortBy)
        );
    }

    private LocalDateTime parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) return null;
        try {
            return LocalDateTime.parse(dateStr + "T00:00:00");
        } catch (Exception e) {
            return null;
        }
    }

    private void validateOwnership(String ownerEmail, String requestEmail) {
        if (!ownerEmail.equals(requestEmail)) {
            throw new ForbiddenException("You don't have permission to modify this item");
        }
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private String toJson(List<String> list) {
        try {
            return objectMapper.writeValueAsString(list);
        } catch (Exception e) {
            return "[]";
        }
    }

    private List<String> fromJson(String json) {
        if (json == null || json.isEmpty()) return new ArrayList<>();
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    public ItemDTO.Response mapToLostItemResponse(LostItem item) {
        return ItemDTO.Response.builder()
                .id(item.getId())
                .title(item.getTitle())
                .description(item.getDescription())
                .category(item.getCategory())
                .location(item.getLocation())
                .imageUrl(item.getImageUrl())
                .additionalImages(fromJson(item.getAdditionalImages()))
                .status(item.getStatus())
                .dateLostOrFound(item.getDateLost())
                .qrCodeUrl(item.getQrCodeUrl())
                .viewCount(item.getViewCount())
                .itemType("LOST")
                .createdBy(mapToUserSummary(item.getCreatedBy()))
                .createdAt(item.getCreatedAt())
                .updatedAt(item.getUpdatedAt())
                .claimCount(item.getClaims() != null ? item.getClaims().size() : 0)
                .build();
    }

    public ItemDTO.Response mapToFoundItemResponse(FoundItem item) {
        return ItemDTO.Response.builder()
                .id(item.getId())
                .title(item.getTitle())
                .description(item.getDescription())
                .category(item.getCategory())
                .location(item.getLocation())
                .imageUrl(item.getImageUrl())
                .additionalImages(fromJson(item.getAdditionalImages()))
                .status(item.getStatus())
                .dateLostOrFound(item.getDateFound())
                .storageLocation(item.getStorageLocation())
                .qrCodeUrl(item.getQrCodeUrl())
                .viewCount(item.getViewCount())
                .itemType("FOUND")
                .createdBy(mapToUserSummary(item.getCreatedBy()))
                .createdAt(item.getCreatedAt())
                .updatedAt(item.getUpdatedAt())
                .claimCount(item.getClaims() != null ? item.getClaims().size() : 0)
                .build();
    }

    private ItemDTO.UserSummary mapToUserSummary(User user) {
        return ItemDTO.UserSummary.builder()
                .id(user.getId())
                .name(user.getName())
                .profileImage(user.getProfileImage())
                .department(user.getDepartment())
                .reputationScore(user.getReputationScore())
                .build();
    }
}
